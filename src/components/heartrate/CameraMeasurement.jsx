import { useEffect, useState } from "react";
import { Heart, X, Flashlight, FlashlightOff, RotateCcw, CheckCircle2 } from "lucide-react";
import { useCameraPPG } from "../../hooks/useCameraPPG";
import WaveformDisplay from "./WaveformDisplay";
import SignalQualityBadge from "./SignalQualityBadge";
import { addHeartRateLog } from "../../lib/api/heartRateApi";

export default function CameraMeasurement({ userId, onClose, onSaved }) {
  const {
    videoRef,
    status,
    errorMessage,
    torchSupported,
    torchOn,
    isMeasuring,
    elapsedMs,
    durationMs,
    liveData,
    finalResult,
    start,
    stop,
    setTorch,
    beginMeasurement,
    cancelMeasurement,
  } = useCameraPPG();

  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    start();
    return () => stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async () => {
    if (!finalResult?.bpm) return;
    setSaving(true);
    setSaveError(null);
    try {
      await addHeartRateLog(userId, {
        bpm: finalResult.bpm,
        source: "camera",
        confidence: finalResult.confidence,
      });
      setSaved(true);
      onSaved?.();
    } catch (err) {
      setSaveError(err.message || "Couldn't save this reading. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleRetry = () => {
    setSaved(false);
    cancelMeasurement();
  };

  const progressPct = Math.min(100, (elapsedMs / durationMs) * 100);
  const secondsLeft = Math.max(0, Math.ceil((durationMs - elapsedMs) / 1000));

  const isPermissionState = ["denied", "unsupported", "no-camera", "error"].includes(status);

  return (
    <div className="fixed inset-0 bg-slate-950/70 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[92vh] flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-50 flex items-center justify-center">
              <Heart size={15} className="text-rose-500" />
            </div>
            <p className="text-sm font-semibold text-slate-900">Camera Heart Rate</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5">
          {/* Permission / error states */}
          {isPermissionState && (
            <div className="text-center py-8 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 flex items-center justify-center mx-auto">
                <Heart size={24} className="text-rose-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800 mb-1">
                  {status === "denied" && "Camera permission needed"}
                  {status === "unsupported" && "Camera not supported"}
                  {status === "no-camera" && "No camera found"}
                  {status === "error" && "Couldn't start camera"}
                </p>
                <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">{errorMessage}</p>
              </div>
              <button
                onClick={start}
                className="text-sm font-medium bg-sky-500 hover:bg-sky-600 text-white px-5 py-2.5 rounded-xl transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

          {status === "requesting" && (
            <div className="text-center py-12">
              <div className="w-10 h-10 border-3 border-sky-200 border-t-sky-500 rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-slate-400">Requesting camera access…</p>
            </div>
          )}

          {/* Live measurement view */}
          {status === "streaming" && (
            <>
              {/* Hidden video element used as the camera frame source */}
              <video ref={videoRef} className="hidden" playsInline muted />

              {!finalResult && (
                <>
                  {/* Instruction card */}
                  {!isMeasuring && (
                    <div className="bg-sky-50 border border-sky-100 rounded-2xl p-4 flex gap-3">
                      <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shrink-0">
                        <Flashlight size={16} className="text-sky-500" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-800 mb-0.5">Cover the rear camera</p>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          Gently place your fingertip over the back camera lens and flashlight so it fully covers the
                          lens. Hold still for {Math.round(durationMs / 1000)} seconds.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Torch toggle */}
                  {torchSupported && (
                    <button
                      onClick={() => setTorch(!torchOn)}
                      className={`w-full flex items-center justify-center gap-2 text-sm font-medium py-2.5 rounded-xl border transition-colors ${
                        torchOn
                          ? "bg-amber-50 border-amber-200 text-amber-600"
                          : "bg-white border-slate-200 text-slate-500"
                      }`}
                    >
                      {torchOn ? <Flashlight size={15} /> : <FlashlightOff size={15} />}
                      {torchOn ? "Flashlight On" : "Flashlight Off — tap to enable"}
                    </button>
                  )}
                  {!torchSupported && (
                    <p className="text-xs text-center text-slate-400">
                      Flashlight control isn't available on this device/browser — measuring with ambient light only,
                      which may be less accurate.
                    </p>
                  )}

                  {/* Waveform */}
                  <WaveformDisplay waveform={liveData.waveform} />

                  {/* Live stats row */}
                  <div className="flex items-center justify-between">
                    <SignalQualityBadge quality={liveData.signalQuality} />
                    {isMeasuring && (
                      <div className="flex items-center gap-2">
                        <div className="relative w-2 h-2">
                          <div className="absolute inset-0 rounded-full bg-rose-500 pulse-ring text-rose-500" />
                          <div className="absolute inset-0 rounded-full bg-rose-500" />
                        </div>
                        <span className="text-xs font-medium text-slate-500">Recording</span>
                      </div>
                    )}
                  </div>

                  {/* BPM live readout */}
                  <div className="text-center py-2">
                    <div className="flex items-end justify-center gap-1.5">
                      <span className="text-5xl font-bold text-slate-900 tabular-nums">
                        {liveData.bpm ?? "--"}
                      </span>
                      <span className="text-sm font-medium text-slate-400 mb-2">bpm</span>
                    </div>
                    {isMeasuring && (
                      <p className="text-xs text-slate-400 mt-1">{secondsLeft}s remaining</p>
                    )}
                  </div>

                  {/* Progress bar */}
                  {isMeasuring && (
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-rose-500 rounded-full transition-all duration-200"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  )}

                  {/* Start/Cancel button */}
                  {!isMeasuring ? (
                    <button
                      onClick={beginMeasurement}
                      className="w-full bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold py-3.5 rounded-2xl transition-colors flex items-center justify-center gap-2"
                    >
                      <Heart size={16} /> Start Measurement
                    </button>
                  ) : (
                    <button
                      onClick={cancelMeasurement}
                      className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-semibold py-3.5 rounded-2xl transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </>
              )}

              {/* Result view */}
              {finalResult && (
                <div className="space-y-5 animate-fade-in-up">
                  {finalResult.bpm ? (
                    <>
                      <div className="text-center py-4">
                        <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                          <CheckCircle2 size={28} className="text-emerald-500" />
                        </div>
                        <div className="flex items-end justify-center gap-1.5">
                          <span className="text-6xl font-bold text-slate-900 tabular-nums">{finalResult.bpm}</span>
                          <span className="text-base font-medium text-slate-400 mb-2.5">bpm</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-2">
                          {finalResult.confidence}% confidence · {Math.round(finalResult.durationMs / 1000)}s reading
                        </p>
                      </div>

                      {!saved ? (
                        <div className="space-y-3">
                          {saveError && (
                            <div className="bg-rose-50 text-rose-600 text-xs rounded-xl p-3">{saveError}</div>
                          )}
                          <div className="flex gap-3">
                            <button
                              onClick={handleRetry}
                              className="flex-1 flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-semibold py-3.5 rounded-2xl transition-colors"
                            >
                              <RotateCcw size={14} /> Retry
                            </button>
                            <button
                              onClick={handleSave}
                              disabled={saving}
                              className="flex-1 bg-sky-500 hover:bg-sky-600 disabled:opacity-60 text-white text-sm font-semibold py-3.5 rounded-2xl transition-colors"
                            >
                              {saving ? "Saving…" : "Save Result"}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="bg-emerald-50 text-emerald-600 text-sm font-medium text-center py-3 rounded-2xl">
                            Saved to your history
                          </div>
                          <button
                            onClick={onClose}
                            className="w-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold py-3.5 rounded-2xl transition-colors"
                          >
                            Done
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-6 space-y-4">
                      <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto">
                        <Heart size={24} className="text-amber-400" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800 mb-1">Couldn't get a reading</p>
                        <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                          {finalResult.failureReason} Make sure your finger fully covers the camera and flashlight,
                          and stay still.
                        </p>
                      </div>
                      <button
                        onClick={handleRetry}
                        className="text-sm font-medium bg-sky-500 hover:bg-sky-600 text-white px-5 py-2.5 rounded-xl transition-colors"
                      >
                        Try Again
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
