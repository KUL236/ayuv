import { Watch, X, Bluetooth, BluetoothConnected, CheckCircle2, AlertTriangle } from "lucide-react";
import { useSmartWatch } from "../../hooks/useSmartWatch";

function formatTime(iso) {
  if (!iso) return null;
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function SmartWatchConnect({ userId, onClose }) {
  const { status, errorMessage, connection, latestReading, isBluetoothSupported, connect, disconnect } =
    useSmartWatch(userId);

  const handleConnect = async () => {
    await connect();
  };

  const handleDisconnect = () => {
    disconnect();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[92vh] flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-violet-50 flex items-center justify-center">
              <Watch size={15} className="text-violet-500" />
            </div>
            <p className="text-sm font-semibold text-slate-900">Connect Smart Watch</p>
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
          {/* Already connected */}
          {connection.connected ? (
            <div className="space-y-5">
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                  <BluetoothConnected size={26} className="text-emerald-500" />
                </div>
                <p className="text-sm font-semibold text-slate-900">{connection.deviceName}</p>
                <p className="text-xs text-emerald-500 font-medium mt-1">Connected</p>
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Latest heart rate</span>
                  <span className="font-semibold text-slate-900">
                    {latestReading?.bpm ? `${latestReading.bpm} bpm` : "Waiting for data…"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Last sync</span>
                  <span className="font-medium text-slate-700">
                    {formatTime(connection.lastSyncAt) || "Not yet synced"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Paired since</span>
                  <span className="font-medium text-slate-700">{formatTime(connection.connectedAt)}</span>
                </div>
              </div>

              {!latestReading && (
                <p className="text-xs text-slate-400 text-center leading-relaxed">
                  Keep this page open and your watch nearby — readings will appear here automatically as your watch
                  sends them.
                </p>
              )}

              <button
                onClick={handleDisconnect}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-semibold py-3.5 rounded-2xl transition-colors"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <>
              {/* Unsupported state */}
              {(status === "unsupported" || !isBluetoothSupported) && (
                <div className="text-center py-8 space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-rose-50 flex items-center justify-center mx-auto">
                    <AlertTriangle size={24} className="text-rose-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800 mb-1">Bluetooth not available</p>
                    <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                      {errorMessage || "This browser doesn't support Web Bluetooth. Try Chrome on Android."}
                    </p>
                  </div>
                </div>
              )}

              {/* Error state */}
              {status === "error" && (
                <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 flex gap-3">
                  <AlertTriangle size={16} className="text-rose-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-rose-600 leading-relaxed">{errorMessage}</p>
                </div>
              )}

              {/* Default / idle state */}
              {(status === "idle" || status === "error") && isBluetoothSupported && (
                <>
                  <div className="text-center py-4">
                    <div className="w-16 h-16 rounded-2xl bg-violet-50 flex items-center justify-center mx-auto mb-4">
                      <Watch size={26} className="text-violet-400" />
                    </div>
                    <p className="text-sm font-semibold text-slate-800 mb-1">Pair a heart rate device</p>
                    <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                      Connect a smartwatch or chest strap that supports the standard Bluetooth Heart Rate service.
                      Make sure it's powered on and nearby.
                    </p>
                  </div>

                  <button
                    onClick={handleConnect}
                    className="w-full flex items-center justify-center gap-2 bg-violet-500 hover:bg-violet-600 text-white text-sm font-semibold py-3.5 rounded-2xl transition-colors"
                  >
                    <Bluetooth size={16} /> Search for Devices
                  </button>
                </>
              )}

              {(status === "requesting" || status === "connecting") && (
                <div className="text-center py-10">
                  <div className="w-10 h-10 border-3 border-violet-200 border-t-violet-500 rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-sm text-slate-400">
                    {status === "requesting" ? "Choose a device…" : "Connecting…"}
                  </p>
                </div>
              )}
            </>
          )}

          {/* Health Connect note */}
          <div className="flex gap-2.5 items-start bg-sky-50 rounded-xl p-3">
            <CheckCircle2 size={14} className="text-sky-500 shrink-0 mt-0.5" />
            <p className="text-xs text-sky-700 leading-relaxed">
              Only heart rate data is read from your device. Sleep, steps, and calories aren't collected yet.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
