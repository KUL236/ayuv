import { useState, useEffect, useCallback } from "react";
import { Camera, Watch, Heart, BluetoothConnected } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import MetricCard from "../components/MetricCard";
import HeartRateActionButton from "../components/heartrate/HeartRateActionButton";
import HeartRateHistory from "../components/heartrate/HeartRateHistory";
import CameraMeasurement from "../components/heartrate/CameraMeasurement";
import SmartWatchConnect from "../components/heartrate/SmartWatchConnect";
import { getHeartRateLogs, deleteHeartRateLog, getHeartRateStats } from "../lib/api/heartRateApi";
import { getWatchConnection } from "../lib/heartRateStorage";

export default function HeartRatePage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [watchConnection, setWatchConnection] = useState(() => getWatchConnection());
  const [activeModal, setActiveModal] = useState(null); // "camera" | "watch" | null

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const logs = await getHeartRateLogs(user.id, 100);
      setEntries(logs);
    } finally {
      setLoading(false);
    }
    setWatchConnection(getWatchConnection());
  }, [user]);

  useEffect(() => {
    queueMicrotask(() => refresh());
  }, [refresh]);

  const handleDelete = async (id) => {
    await deleteHeartRateLog(id);
    refresh();
  };

  const stats = getHeartRateStats(entries);
  const latest = entries[0];

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Heart Rate</h1>
        <p className="text-sm text-slate-400 mt-0.5">Measure with your camera or connect a smartwatch</p>
      </div>

      {/* Connected watch banner */}
      {watchConnection.connected && (
        <button
          onClick={() => setActiveModal("watch")}
          className="w-full flex items-center gap-3 bg-violet-50 border border-violet-100 rounded-2xl p-3.5 text-left hover:bg-violet-100/60 transition-colors"
        >
          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shrink-0">
            <BluetoothConnected size={15} className="text-violet-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-violet-700">{watchConnection.deviceName} connected</p>
            <p className="text-xs text-violet-400">Tap to view connection details</p>
          </div>
        </button>
      )}

      {/* Stats overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Latest Reading"
          value={latest ? latest.bpm : "--"}
          unit={latest ? "bpm" : undefined}
          icon={Heart}
          color="coral"
          subtitle={latest ? new Date(latest.logged_at).toLocaleDateString() : loading ? "Loading…" : "No data yet"}
        />
        <MetricCard label="Average" value={stats.avg ?? "--"} unit={stats.avg ? "bpm" : undefined} icon={Heart} color="brand" />
        <MetricCard label="Lowest" value={stats.min ?? "--"} unit={stats.min ? "bpm" : undefined} icon={Heart} color="accent" />
        <MetricCard label="Highest" value={stats.max ?? "--"} unit={stats.max ? "bpm" : undefined} icon={Heart} color="amber" />
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <HeartRateActionButton
          icon={Camera}
          title="Measure with Camera"
          subtitle="Use your phone's camera and flashlight"
          color="rose"
          onClick={() => setActiveModal("camera")}
        />
        <HeartRateActionButton
          icon={Watch}
          title={watchConnection.connected ? "Manage Smart Watch" : "Connect Smart Watch"}
          subtitle={watchConnection.connected ? watchConnection.deviceName : "Pair a Bluetooth heart rate device"}
          color="violet"
          onClick={() => setActiveModal("watch")}
        />
      </div>

      {/* History */}
      <HeartRateHistory entries={entries} onDelete={handleDelete} />

      {/* Modals */}
      {activeModal === "camera" && (
        <CameraMeasurement userId={user.id} onClose={() => { setActiveModal(null); refresh(); }} onSaved={refresh} />
      )}
      {activeModal === "watch" && (
        <SmartWatchConnect userId={user.id} onClose={() => { setActiveModal(null); refresh(); }} />
      )}
    </div>
  );
}
