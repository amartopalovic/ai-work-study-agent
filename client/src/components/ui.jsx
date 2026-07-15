export function Button({ children, variant = "primary", className = "", ...props }) {
  const styles = {
    primary: "bg-accent text-white hover:bg-accent2 disabled:opacity-50",
    ghost: "border border-edge text-muted hover:text-ink hover:bg-card2",
    danger: "bg-red-600/80 text-white hover:bg-red-600 disabled:opacity-50",
  };
  return (
    <button
      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input({ label, className = "", ...props }) {
  return (
    <label className="block">
      {label && <span className="mb-1 block text-xs font-medium text-muted">{label}</span>}
      <input
        className={`w-full rounded-lg border border-edge bg-card2 px-3 py-2 text-sm outline-none placeholder:text-muted/60 focus:border-accent ${className}`}
        {...props}
      />
    </label>
  );
}

export function Textarea({ label, className = "", ...props }) {
  return (
    <label className="block">
      {label && <span className="mb-1 block text-xs font-medium text-muted">{label}</span>}
      <textarea
        className={`w-full rounded-lg border border-edge bg-card2 px-3 py-2 text-sm outline-none placeholder:text-muted/60 focus:border-accent ${className}`}
        {...props}
      />
    </label>
  );
}

export function Select({ label, children, className = "", ...props }) {
  return (
    <label className="block">
      {label && <span className="mb-1 block text-xs font-medium text-muted">{label}</span>}
      <select
        className={`w-full rounded-lg border border-edge bg-card2 px-3 py-2 text-sm outline-none focus:border-accent ${className}`}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function Badge({ children, color = "accent" }) {
  const colors = {
    accent: "bg-accent/15 text-accent2",
    green: "bg-emerald-500/15 text-emerald-400",
    gray: "bg-gray-500/15 text-gray-400",
    yellow: "bg-amber-500/15 text-amber-400",
  };
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${colors[color]}`}>
      {children}
    </span>
  );
}

export function LoadingSpinner({ className = "" }) {
  return (
    <div className={`flex justify-center py-10 ${className}`}>
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-edge border-t-accent" />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, hint }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-edge py-12 text-center">
      {Icon && <Icon size={28} className="text-muted" />}
      <p className="text-sm font-medium">{title}</p>
      {hint && <p className="max-w-sm text-xs text-muted">{hint}</p>}
    </div>
  );
}
