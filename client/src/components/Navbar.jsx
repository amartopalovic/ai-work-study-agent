import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar({ title, subtitle, children }) {
  const { user } = useAuth();
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-edge px-6 py-4">
      <div>
        <h1 className="text-lg font-semibold">{title}</h1>
        {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        {children}
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/20 text-sm font-semibold text-accent2">
          {(user?.name || "?").charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
