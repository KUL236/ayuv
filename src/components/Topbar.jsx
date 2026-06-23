import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Calendar, Bell, X, Activity, CheckCircle2, Dumbbell } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

const notifications = [
  { text: "Welcome to AYUV — start by logging your first metric", time: "now", icon: Activity, color: "bg-sky-50 text-sky-500" },
  { text: "Set a weight goal to unlock your AI plan", time: "tip", icon: CheckCircle2, color: "bg-emerald-50 text-emerald-500" },
  { text: "Log a workout to see it on your dashboard", time: "tip", icon: Dumbbell, color: "bg-amber-50 text-amber-500" },
];

export default function Topbar() {
  const [notifOpen, setNotifOpen] = useState(false);
  const { profile, user } = useAuth();
  const navigate = useNavigate();

  const initials = profile?.avatar_initials || (profile?.full_name || user?.email || "?").slice(0, 2).toUpperCase();
  const today = new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

  return (
    <header className="bg-white border-b border-slate-100 px-4 md:px-6 py-3 md:py-3.5 flex items-center gap-3 md:gap-4 shrink-0">
      {/* Mobile logo */}
      <div className="md:hidden w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-violet-500 flex items-center justify-center shrink-0">
        <Activity size={15} className="text-white" />
      </div>

      {/* Search */}
      <div className="hidden sm:block flex-1 max-w-xs relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
        <input
          type="text"
          placeholder="Search metrics, workouts..."
          className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-100 rounded-xl text-slate-700 placeholder-slate-300 focus:outline-none focus:border-sky-200 focus:ring-2 focus:ring-sky-50 transition-all"
        />
      </div>

      <div className="flex items-center gap-2 ml-auto">
        {/* Date */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 border border-slate-100 px-3 py-2 rounded-xl">
          <Calendar size={13} />
          <span>{today}</span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative w-9 h-9 bg-white border border-slate-100 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:border-slate-200 transition-all"
            aria-label="Notifications"
          >
            <Bell size={16} />
            <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-rose-500 rounded-full" />
          </button>
          {notifOpen && (
            <div className="absolute right-0 top-11 w-72 max-w-[85vw] bg-white border border-slate-100 rounded-2xl shadow-xl z-50 overflow-hidden">
              <div className="p-3 border-b border-slate-100 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-800">Notifications</p>
                <button onClick={() => setNotifOpen(false)} aria-label="Close">
                  <X size={14} className="text-slate-400" />
                </button>
              </div>
              {notifications.map((n, i) => (
                <div
                  key={i}
                  className="p-3 flex gap-3 hover:bg-slate-50 cursor-pointer transition-colors border-b border-slate-50 last:border-0"
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${n.color} shrink-0`}>
                    <n.icon size={14} />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-700">{n.text}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{n.time}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Avatar */}
        <button
          onClick={() => navigate("/profile")}
          className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold cursor-pointer shrink-0"
          aria-label="Go to profile"
        >
          {initials}
        </button>
      </div>
    </header>
  );
}
