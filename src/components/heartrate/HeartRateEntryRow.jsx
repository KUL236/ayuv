import { Camera, Watch, PenLine, Trash2 } from "lucide-react";

const SOURCE_CONFIG = {
  camera: { label: "Camera", icon: Camera, classes: "bg-rose-50 text-rose-500" },
  watch: { label: "Smart Watch", icon: Watch, classes: "bg-violet-50 text-violet-500" },
  manual: { label: "Manual", icon: PenLine, classes: "bg-slate-100 text-slate-500" },
};

function zoneForBpm(bpm) {
  if (bpm < 60) return { label: "Low", classes: "text-sky-500" };
  if (bpm <= 100) return { label: "Normal", classes: "text-emerald-500" };
  if (bpm <= 140) return { label: "Elevated", classes: "text-amber-500" };
  return { label: "High", classes: "text-rose-500" };
}

export default function HeartRateEntryRow({ entry, onDelete }) {
  const config = SOURCE_CONFIG[entry.source] || SOURCE_CONFIG.manual;
  const Icon = config.icon;
  const zone = zoneForBpm(entry.bpm);
  const date = new Date(entry.logged_at || entry.timestamp);

  return (
    <div className="flex items-center gap-3.5 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${config.classes}`}>
        <Icon size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-1.5">
          <span className="text-base font-bold text-slate-900">{entry.bpm}</span>
          <span className="text-xs text-slate-400">bpm</span>
          <span className={`text-xs font-medium ${zone.classes}`}>· {zone.label}</span>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">
          {config.label} ·{" "}
          {date.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
        </p>
      </div>
      {typeof entry.confidence === "number" && (
        <span className="text-xs text-slate-400 shrink-0 hidden sm:inline">{entry.confidence}% conf.</span>
      )}
      {onDelete && (
        <button
          onClick={() => onDelete(entry.id)}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-colors opacity-0 group-hover:opacity-100 shrink-0"
          aria-label="Delete entry"
        >
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
}
