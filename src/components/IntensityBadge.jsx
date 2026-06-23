const map = {
  "Very High": "bg-rose-50 text-rose-600",
  High: "bg-orange-50 text-orange-600",
  Medium: "bg-amber-50 text-amber-600",
  Low: "bg-emerald-50 text-emerald-600",
};

export default function IntensityBadge({ level }) {
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${map[level] || "bg-slate-100 text-slate-500"}`}>
      {level}
    </span>
  );
}
