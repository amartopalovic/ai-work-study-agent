export default function ChartCard({ title, subtitle, children, right }) {
  return (
    <div className="rounded-xl border border-edge bg-card p-4">
      <div className="mb-3 flex items-start justify-between">
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}
