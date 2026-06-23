import { HeartCrack } from "lucide-react";
import SectionHeader from "../SectionHeader";
import HeartRateEntryRow from "./HeartRateEntryRow";

export default function HeartRateHistory({ entries, onDelete }) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
      <SectionHeader title="Heart Rate History" subtitle={`${entries.length} measurement${entries.length === 1 ? "" : "s"}`} />

      {entries.length === 0 ? (
        <div className="text-center py-10">
          <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-3">
            <HeartCrack size={20} className="text-slate-300" />
          </div>
          <p className="text-sm font-medium text-slate-500">No measurements yet</p>
          <p className="text-xs text-slate-400 mt-1">Use the camera or connect a smartwatch to get started</p>
        </div>
      ) : (
        <div className="space-y-1 -mx-1">
          {entries.map((entry) => (
            <HeartRateEntryRow key={entry.id} entry={entry} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
