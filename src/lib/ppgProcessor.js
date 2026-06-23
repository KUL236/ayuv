// ─── PPG Signal Processing ──────────────────────────────────────────────────
// Real photoplethysmography (PPG) processing for camera-based heart rate.
//
// How it works:
// 1. Camera (rear, with torch/flashlight on) is placed under a fingertip.
// 2. Each video frame's average red-channel intensity is sampled — blood
//    volume changes in the fingertip capillaries with each heartbeat,
//    modulating how much light reaches the sensor.
// 3. The resulting red-intensity time series is the raw PPG signal.
// 4. We detrend, smooth, and run peak detection on it to find inter-beat
//    intervals, then convert those intervals to BPM.
//
// No randomness, no fake data — BPM is only ever reported once enough
// real peak-to-peak intervals have been detected from actual camera frames.

/** Rolling buffer of raw samples: { t: msTimestamp, value: avgRedIntensity } */
export class PPGBuffer {
  constructor(maxDurationMs = 20000) {
    this.maxDurationMs = maxDurationMs;
    this.samples = [];
  }

  push(timestamp, value) {
    this.samples.push({ t: timestamp, value });
    const cutoff = timestamp - this.maxDurationMs;
    while (this.samples.length && this.samples[0].t < cutoff) {
      this.samples.shift();
    }
  }

  clear() {
    this.samples = [];
  }

  get length() {
    return this.samples.length;
  }

  /** Approximate sample rate (Hz) based on recent samples. */
  get sampleRate() {
    if (this.samples.length < 2) return 0;
    const span = this.samples[this.samples.length - 1].t - this.samples[0].t;
    if (span <= 0) return 0;
    return (this.samples.length - 1) / (span / 1000);
  }
}

/** Simple moving-average smoothing to reduce camera/frame noise. */
function movingAverage(values, windowSize) {
  if (windowSize <= 1) return values.slice();
  const out = new Array(values.length);
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= windowSize) sum -= values[i - windowSize];
    out[i] = i >= windowSize - 1 ? sum / windowSize : values[i];
  }
  return out;
}

/** Remove slow drift (e.g. finger pressure changes, lighting shifts) by
 * subtracting a longer moving average from a shorter one (band-pass-ish). */
function detrend(values, slowWindow) {
  const slow = movingAverage(values, slowWindow);
  return values.map((v, i) => v - slow[i]);
}

/**
 * Detect peaks in a detrended PPG signal and derive BPM from the average
 * inter-peak interval. Returns null if not enough reliable peaks found.
 */
function detectPeaksAndBpm(times, signal, sampleRate) {
  if (signal.length < sampleRate * 3) return null; // need at least ~3s of data

  // Estimate noise level to set an adaptive peak threshold.
  const mean = signal.reduce((a, b) => a + b, 0) / signal.length;
  const variance = signal.reduce((a, b) => a + (b - mean) ** 2, 0) / signal.length;
  const stdDev = Math.sqrt(variance);
  if (stdDev < 1e-6) return null; // flat signal — no finger / no pulsation

  const threshold = mean + stdDev * 0.35;

  // Minimum distance between peaks: cap plausible HR at 220bpm (~273ms apart)
  const minPeakDistanceSamples = Math.max(1, Math.round(sampleRate * 0.27));

  const peakIndices = [];
  for (let i = 2; i < signal.length - 2; i++) {
    const v = signal[i];
    if (
      v > threshold &&
      v >= signal[i - 1] &&
      v >= signal[i + 1] &&
      v > signal[i - 2] &&
      v > signal[i + 2]
    ) {
      const last = peakIndices[peakIndices.length - 1];
      if (last === undefined || i - last >= minPeakDistanceSamples) {
        peakIndices.push(i);
      }
    }
  }

  if (peakIndices.length < 4) return null; // need several beats for confidence

  const intervals = [];
  for (let i = 1; i < peakIndices.length; i++) {
    const dtMs = times[peakIndices[i]] - times[peakIndices[i - 1]];
    intervals.push(dtMs);
  }

  // Filter out physiologically implausible intervals (< 30bpm or > 220bpm)
  const plausible = intervals.filter((dt) => dt >= 273 && dt <= 2000);
  if (plausible.length < 3) return null;

  // Use median for robustness against one bad beat detection.
  const sorted = [...plausible].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const bpm = 60000 / median;

  // Confidence: how consistent are the intervals? Lower variance = higher confidence.
  const avgInterval = plausible.reduce((a, b) => a + b, 0) / plausible.length;
  const intervalVariance =
    plausible.reduce((a, b) => a + (b - avgInterval) ** 2, 0) / plausible.length;
  const intervalStdDev = Math.sqrt(intervalVariance);
  const consistency = Math.max(0, 1 - intervalStdDev / avgInterval);
  const confidence = Math.round(Math.min(100, consistency * 100));

  return {
    bpm: Math.round(bpm),
    confidence,
    beatsDetected: peakIndices.length,
  };
}

/**
 * Analyze the current PPG buffer and return live waveform + signal quality
 * + (if enough data) a BPM estimate. Designed to be called on every frame
 * tick for a live updating UI.
 */
export function analyzePPGBuffer(buffer, { smoothWindowApproxMs = 120 } = {}) {
  const sampleRate = buffer.sampleRate;
  if (buffer.length < 10 || sampleRate <= 0) {
    return {
      waveform: [],
      signalQuality: "no-signal",
      sampleRate: 0,
      bpm: null,
      confidence: 0,
    };
  }

  const times = buffer.samples.map((s) => s.t);
  const raw = buffer.samples.map((s) => s.value);

  const fastWindow = Math.max(1, Math.round((smoothWindowApproxMs / 1000) * sampleRate));
  const smoothed = movingAverage(raw, fastWindow);

  const slowWindow = Math.max(fastWindow * 4, Math.round(sampleRate * 1.5));
  const detrended = detrend(smoothed, slowWindow);

  // Normalize for display (-1 to 1 range) using recent peak amplitude.
  const recentSlice = detrended.slice(-Math.min(detrended.length, Math.round(sampleRate * 4)));
  const maxAbs = Math.max(1e-6, ...recentSlice.map((v) => Math.abs(v)));
  const waveform = detrended
    .slice(-Math.min(detrended.length, Math.round(sampleRate * 6)))
    .map((v) => v / maxAbs);

  // Signal quality heuristic based on amplitude of pulsation relative to noise floor.
  const mean = raw.reduce((a, b) => a + b, 0) / raw.length;
  const brightnessOk = mean > 5 && mean < 250; // finger should mostly cover lens + torch on
  let signalQuality;
  if (brightnessOk) {
    if (maxAbs > 2.5) signalQuality = "good";
    else if (maxAbs > 0.8) signalQuality = "fair";
    else signalQuality = "poor";
  } else {
    signalQuality = mean <= 5 ? "too-dark" : "no-finger";
  }

  const result = detectPeaksAndBpm(times, detrended, sampleRate);

  return {
    waveform,
    signalQuality,
    sampleRate: Math.round(sampleRate * 10) / 10,
    bpm: result?.bpm ?? null,
    confidence: result?.confidence ?? 0,
    beatsDetected: result?.beatsDetected ?? 0,
    avgBrightness: Math.round(mean),
  };
}

/** Extract average red-channel intensity from a video frame via canvas. */
export function getAverageRedIntensity(videoEl, canvasCtx, sampleSize = 50) {
  const w = canvasCtx.canvas.width;
  const h = canvasCtx.canvas.height;
  canvasCtx.drawImage(videoEl, 0, 0, w, h);

  // Sample a centered square region rather than the whole frame for speed
  // and to focus on where the fingertip should be covering the lens.
  const sx = Math.max(0, Math.floor(w / 2 - sampleSize / 2));
  const sy = Math.max(0, Math.floor(h / 2 - sampleSize / 2));
  const sw = Math.min(sampleSize, w);
  const sh = Math.min(sampleSize, h);

  const frame = canvasCtx.getImageData(sx, sy, sw, sh);
  const data = frame.data;
  let sum = 0;
  const pixelCount = data.length / 4;
  for (let i = 0; i < data.length; i += 4) {
    sum += data[i]; // red channel
  }
  return sum / pixelCount;
}
