import { ChevronRight } from "lucide-react";

export default function SectionHeader({ title, subtitle, action, onAction }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div>
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {action && (
        <button
          onClick={onAction}
          className="text-xs font-medium text-sky-500 hover:text-sky-600 flex items-center gap-1 transition-colors"
        >
          {action} <ChevronRight size={12} />
        </button>
      )}
    </div>
  );
}
