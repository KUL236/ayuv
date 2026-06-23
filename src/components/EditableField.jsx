import { useState } from "react";
import { Pencil, Check, X } from "lucide-react";

export default function EditableField({ label, value, unit, onSave, type = "number", options }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value ?? "");
  const [saving, setSaving] = useState(false);

  const startEdit = () => {
    setDraft(value ?? "");
    setEditing(true);
  };

  const cancel = () => setEditing(false);

  const save = async () => {
    setSaving(true);
    try {
      await onSave(type === "number" ? Number(draft) : draft);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0 gap-3">
      <span className="text-sm text-slate-500 shrink-0">{label}</span>

      {!editing ? (
        <button onClick={startEdit} className="flex items-center gap-1.5 group">
          <span className="text-sm font-semibold text-slate-800">
            {value ?? "—"} {value != null && unit}
          </span>
          <Pencil size={12} className="text-slate-300 group-hover:text-sky-500 transition-colors" />
        </button>
      ) : (
        <div className="flex items-center gap-1.5">
          {options ? (
            <select
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="text-sm border border-sky-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-sky-100"
              autoFocus
            >
              {options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={type}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="w-20 text-sm border border-sky-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-sky-100"
              autoFocus
            />
          )}
          <button onClick={save} disabled={saving} className="w-6 h-6 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center hover:bg-emerald-100">
            <Check size={13} />
          </button>
          <button onClick={cancel} className="w-6 h-6 rounded-md bg-slate-100 text-slate-400 flex items-center justify-center hover:bg-slate-200">
            <X size={13} />
          </button>
        </div>
      )}
    </div>
  );
}
