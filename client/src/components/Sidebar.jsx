import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Bot,
  Timer,
  StickyNote,
  Repeat,
  Target,
  BarChart3,
  Hourglass,
  Settings,
  LogOut,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/chat", label: "AI Agent", icon: Bot },
  { to: "/tracking", label: "Tracker", icon: Timer },
  { to: "/notes", label: "Notes", icon: StickyNote },
  { to: "/habits", label: "Habits", icon: Repeat },
  { to: "/goals", label: "Goals", icon: Target },
  { to: "/statistics", label: "Statistics", icon: BarChart3 },
  { to: "/focus", label: "Focus Timer", icon: Hourglass },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const { logout } = useAuth();

  return (
    <aside className="flex h-screen w-16 shrink-0 flex-col border-r border-edge bg-card md:w-60">
      <div className="flex items-center gap-2 px-4 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/20 text-accent2">
          <Sparkles size={18} />
        </div>
        <div className="hidden md:block">
          <p className="text-sm font-semibold leading-tight">AI Agent</p>
          <p className="text-xs text-muted">Work & Study</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-2">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? "bg-accent/15 font-medium text-accent2"
                  : "text-muted hover:bg-card2 hover:text-ink"
              }`
            }
          >
            <Icon size={18} className="shrink-0" />
            <span className="hidden md:inline">{label}</span>
          </NavLink>
        ))}
      </nav>

      <button
        onClick={logout}
        className="mx-2 mb-4 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted transition-colors hover:bg-card2 hover:text-ink"
      >
        <LogOut size={18} className="shrink-0" />
        <span className="hidden md:inline">Logout</span>
      </button>
    </aside>
  );
}
