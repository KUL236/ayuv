import { useRef, useState, useCallback, useEffect } from "react";
import { PPGBuffer, analyzePPGBuffer, getAverageRedIntensity } from "../lib/ppgProcessor";

/**
 * @typedef {"idle"|"requesting"|"streaming"|"denied"|"unsupported"|"no-camera"|"error"} CameraStatus
 */

const MEASUREMENT_DURATION_MS = 20000; // 20s measurement window
const MIN_DURATION_FOR_RESULT_MS = 10000; // need at least 10s before accepting a result

/**
 * Manages the rear camera + torch for finger-based PPG heart rate capture.
 * Handles permissions, device errors, live signal analysis, and timed
 * measurement sessions. Pure browser APIs — no native CameraX dependency.
 */
export function useCameraPPG() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const bufferRef = useRef(new PPGBuffer());
  const startTimeRef = useRef(null);

  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState(null);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [liveData, setLiveData] = useState({
    waveform: [],
    signalQuality: "no-signal",
    bpm: null,
    confidence: 0,
  });
  const [finalResult, setFinalResult] = useState(null);

  // elapsedMs is read inside the rAF loop's finishMeasurement call; keep a
  // ref mirror so that closure always sees the latest value without having
  // to recreate the loop callback on every tick.
  const elapsedMsRef = useRef(0);
  useEffect(() => {
    elapsedMsRef.current = elapsedMs;
  }, [elapsedMs]);

  // Lazily create the offscreen sampling canvas outside of render.
  const getCanvas = useCallback(() => {
    if (!canvasRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = 80;
      canvas.height = 80;
      canvasRef.current = canvas;
    }
    return canvasRef.current;
  }, []);

  const stopStream = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setTorchOn(false);
    setTorchSupported(false);
  }, []);

  const setTorch = useCallback(async (on) => {
    const track = streamRef.current?.getVideoTracks?.()[0];
    if (!track) return;
    try {
      await track.applyConstraints({ advanced: [{ torch: on }] });
      setTorchOn(on);
    } catch {
      // Torch control not supported on this device/browser — measurement
      // can still proceed using ambient light, just less reliably.
      setTorchSupported(false);
    }
  }, []);

  const finishMeasurement = useCallback((analysis) => {
    setIsMeasuring(false);
    startTimeRef.current = null;

    const elapsed = elapsedMsRef.current;
    const hasEnoughTime = elapsed >= MIN_DURATION_FOR_RESULT_MS;
    const hasResult = analysis?.bpm != null && analysis.confidence >= 40;

    if (hasEnoughTime && hasResult) {
      setFinalResult({
        bpm: analysis.bpm,
        confidence: analysis.confidence,
        durationMs: Math.round(elapsed),
        signalQuality: analysis.signalQuality,
      });
    } else {
      setFinalResult({
        bpm: null,
        confidence: analysis?.confidence ?? 0,
        durationMs: Math.round(elapsed),
        signalQuality: analysis?.signalQuality ?? "no-signal",
        failureReason: !hasEnoughTime
          ? "Measurement was stopped too early."
          : "Signal quality was too low — couldn't get a reliable reading.",
      });
    }

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startSamplingLoop = useCallback(() => {
    const ctx = getCanvas().getContext("2d", { willReadFrequently: true });

    const tick = () => {
      const video = videoRef.current;
      if (video && video.readyState >= 2) {
        const intensity = getAverageRedIntensity(video, ctx);
        const now = performance.now();
        bufferRef.current.push(now, intensity);

        const analysis = analyzePPGBuffer(bufferRef.current);
        setLiveData(analysis);

        if (startTimeRef.current != null) {
          const elapsed = now - startTimeRef.current;
          setElapsedMs(elapsed);
          elapsedMsRef.current = elapsed;

          if (elapsed >= MEASUREMENT_DURATION_MS) {
            finishMeasurement(analysis);
            return;
          }
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [getCanvas, finishMeasurement]);

  const start = useCallback(async () => {
    setErrorMessage(null);
    setFinalResult(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("unsupported");
      setErrorMessage("Your browser doesn't support camera access. Try a recent version of Chrome on Android.");
      return;
    }

    setStatus("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 320 },
          height: { ideal: 240 },
          frameRate: { ideal: 30, min: 15 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const track = stream.getVideoTracks()[0];
      const capabilities = track.getCapabilities?.() || {};
      const hasTorch = !!capabilities.torch;
      setTorchSupported(hasTorch);

      if (hasTorch) {
        await setTorch(true);
      }

      setStatus("streaming");
      bufferRef.current.clear();
      startSamplingLoop();
    } catch (err) {
      stopStream();
      if (err?.name === "NotAllowedError" || err?.name === "PermissionDeniedError") {
        setStatus("denied");
        setErrorMessage("Camera permission was denied. Enable camera access in your browser/site settings to measure heart rate.");
      } else if (err?.name === "NotFoundError" || err?.name === "DevicesNotFoundError") {
        setStatus("no-camera");
        setErrorMessage("No camera was found on this device.");
      } else if (err?.name === "NotReadableError") {
        setStatus("error");
        setErrorMessage("The camera is already in use by another app. Close it and try again.");
      } else {
        setStatus("error");
        setErrorMessage(err?.message || "Couldn't access the camera. Please try again.");
      }
    }
  }, [setTorch, stopStream, startSamplingLoop]);

  const beginMeasurement = useCallback(() => {
    setFinalResult(null);
    setElapsedMs(0);
    elapsedMsRef.current = 0;
    bufferRef.current.clear();
    startTimeRef.current = performance.now();
    setIsMeasuring(true);
  }, []);

  const cancelMeasurement = useCallback(() => {
    setIsMeasuring(false);
    startTimeRef.current = null;
    setElapsedMs(0);
    elapsedMsRef.current = 0;
    setFinalResult(null);
    bufferRef.current.clear();
  }, []);

  const stop = useCallback(() => {
    cancelMeasurement();
    stopStream();
    setStatus("idle");
  }, [cancelMeasurement, stopStream]);

  useEffect(() => () => stopStream(), [stopStream]);

  return {
    videoRef,
    status, // idle | requesting | streaming | denied | unsupported | no-camera | error
    errorMessage,
    torchSupported,
    torchOn,
    isMeasuring,
    elapsedMs,
    durationMs: MEASUREMENT_DURATION_MS,
    minDurationMs: MIN_DURATION_FOR_RESULT_MS,
    liveData, // { waveform, signalQuality, bpm, confidence }
    finalResult, // null until a measurement completes
    start,
    stop,
    setTorch,
    beginMeasurement,
    cancelMeasurement,
  };
}
