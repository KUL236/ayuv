export default function HeartRateActionButton({ icon: Icon, title, subtitle, color = "rose", onClick }) {
  const colorMap = {
    rose: { bg: "bg-rose-50", icon: "text-rose-500", btn: "bg-rose-500 hover:bg-rose-600" },
    violet: { bg: "bg-violet-50", icon: "text-violet-500", btn: "bg-violet-500 hover:bg-violet-600" },
  };
  const c = colorMap[color] || colorMap.rose;

  return (
    <button
      onClick={onClick}
      className="w-full bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-200 flex items-center gap-4 text-left"
    >
      <div className={`w-12 h-12 rounded-2xl ${c.bg} flex items-center justify-center shrink-0`}>
        <Icon size={22} className={c.icon} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-900">{title}</p>
        <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
      </div>
      <div className={`w-9 h-9 rounded-xl ${c.btn} flex items-center justify-center shrink-0 transition-colors`}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M5 2.5L10 7L5 11.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </button>
  );
}
