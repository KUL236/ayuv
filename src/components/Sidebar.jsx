import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Activity, Settings, HelpCircle, Layers, LogOut } from "lucide-react";
import { navItems } from "../router/navConfig";
import { useAuth } from "../hooks/useAuth";

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <aside
      className={`hidden md:flex flex-col bg-white border-r border-slate-100 transition-all duration-300 shrink-0 ${collapsed ? "w-16" : "w-56"
        }`}
    >
      {/* Logo */}
      <div className={`p-4 flex items-center gap-3 border-b border-slate-100 ${collapsed ? "justify-center" : ""}`}>
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-violet-500 flex items-center justify-center shrink-0">
          <Activity size={15} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="text-sm font-bold text-slate-900 tracking-tight">AYUV</p>
            <p className="text-[10px] text-slate-400 font-medium">Health Platform</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            end={item.path === "/"}
            className={({ isActive }) =>
              `w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive ? "bg-sky-50 text-sky-600" : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
              } ${collapsed ? "justify-center" : ""}`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon size={17} className="shrink-0" />
                {!collapsed && <span>{item.label}</span>}
                {!collapsed && isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-sky-500" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-3 border-t border-slate-100 space-y-0.5">

        <button
          onClick={() => navigate("/settings")}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all ${collapsed ? "justify-center" : ""
            }`}
        >
          <Settings size={16} />
          {!collapsed && <span>Settings</span>}
        </button>

        <button
          onClick={() => navigate("/help")}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all ${collapsed ? "justify-center" : ""
            }`}
        >
          <HelpCircle size={16} />
          {!collapsed && <span>Help</span>}
        </button>

        <button
          onClick={handleSignOut}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-rose-400 hover:text-rose-600 hover:bg-rose-50 transition-all ${collapsed ? "justify-center" : ""
            }`}
        >
          <LogOut size={16} />
          {!collapsed && <span>Sign Out</span>}
        </button>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all ${collapsed ? "justify-center" : ""
            }`}
        >
          <Layers size={16} />
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
