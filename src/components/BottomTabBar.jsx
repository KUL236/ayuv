import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { MoreHorizontal, X, Settings, HelpCircle } from "lucide-react";
import { navItems, MOBILE_PRIMARY_COUNT } from "../router/navConfig";

export default function BottomTabBar() {
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const primaryItems = navItems.slice(0, MOBILE_PRIMARY_COUNT);
  const overflowItems = navItems.slice(MOBILE_PRIMARY_COUNT);
  const isOverflowActive = overflowItems.some((item) =>
    item.path === "/" ? location.pathname === "/" : location.pathname.startsWith(item.path)
  );

  return (
    <>
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 z-40 pb-[env(safe-area-inset-bottom)]"
        aria-label="Primary"
      >
        <div className="flex items-stretch">
          {primaryItems.map((item) => (
            <NavLink
              key={item.id}
              to={item.path}
              end={item.path === "/"}
              className="flex-1 flex flex-col items-center justify-center gap-1 py-2.5 text-slate-400"
            >
              {({ isActive }) => (
                <>
                  <item.icon size={20} className={isActive ? "text-sky-500" : "text-slate-400"} />
                  <span className={`text-[10px] font-medium ${isActive ? "text-sky-600" : "text-slate-400"}`}>
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}

          {overflowItems.length > 0 && (
            <button
              onClick={() => setMoreOpen(true)}
              className="flex-1 flex flex-col items-center justify-center gap-1 py-2.5"
            >
              <MoreHorizontal size={20} className={isOverflowActive ? "text-sky-500" : "text-slate-400"} />
              <span className={`text-[10px] font-medium ${isOverflowActive ? "text-sky-600" : "text-slate-400"}`}>
                More
              </span>
            </button>
          )}
        </div>
      </nav>

      {/* More sheet */}
      {moreOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex items-end">
          <div className="absolute inset-0 bg-slate-950/50" onClick={() => setMoreOpen(false)} />
          <div className="relative w-full bg-white rounded-t-3xl p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] animate-fade-in-up">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-slate-900">More</p>
              <button
                onClick={() => setMoreOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-50"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2 mb-2">
              {overflowItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    navigate(item.path);
                    setMoreOpen(false);
                  }}
                  className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl hover:bg-slate-50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center">
                    <item.icon size={18} className="text-sky-500" />
                  </div>
                  <span className="text-xs font-medium text-slate-600 text-center">{item.label}</span>
                </button>
              ))}
              <button
                onClick={() => setMoreOpen(false)}
                className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl hover:bg-slate-50 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                  <Settings size={18} className="text-slate-500" />
                </div>
                <span className="text-xs font-medium text-slate-600 text-center">Settings</span>
              </button>
              <button
                onClick={() => setMoreOpen(false)}
                className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl hover:bg-slate-50 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                  <HelpCircle size={18} className="text-slate-500" />
                </div>
                <span className="text-xs font-medium text-slate-600 text-center">Help</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
