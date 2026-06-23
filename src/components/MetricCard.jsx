import { TrendingUp, TrendingDown } from "lucide-react";

const colorMap = {
  brand: { bg: "bg-sky-50", icon: "text-sky-500", badge: "bg-sky-100 text-sky-700" },
  accent: { bg: "bg-emerald-50", icon: "text-emerald-500", badge: "bg-emerald-100 text-emerald-700" },
  amber: { bg: "bg-amber-50", icon: "text-amber-500", badge: "bg-amber-100 text-amber-700" },
  coral: { bg: "bg-rose-50", icon: "text-rose-500", badge: "bg-rose-100 text-rose-700" },
  purple: { bg: "bg-violet-50", icon: "text-violet-500", badge: "bg-violet-100 text-violet-700" },
};

export default function MetricCard({ label, value, unit, icon: Icon, trend, trendVal, color = "brand", subtitle }) {
  const c = colorMap[color] || colorMap.brand;
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center`}>
          <Icon size={18} className={c.icon} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${trend === "up" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"}`}>
            {trend === "up" ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {trendVal}
          </div>
        )}
      </div>
      <div className="space-y-0.5">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-semibold text-slate-900">{value}</span>
          {unit && <span className="text-sm text-slate-400 font-medium">{unit}</span>}
        </div>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
        {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
      </div>
    </div>
  );
}
