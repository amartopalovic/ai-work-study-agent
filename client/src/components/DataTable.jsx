export default function DataTable({ columns, rows, renderRow, emptyMessage = "No data yet." }) {
  if (!rows.length) {
    return <p className="py-8 text-center text-sm text-muted">{emptyMessage}</p>;
  }
  return (
    <div className="overflow-x-auto rounded-xl border border-edge">
      <table className="w-full text-left text-sm">
        <thead className="bg-card2 text-xs uppercase tracking-wide text-muted">
          <tr>
            {columns.map((c) => (
              <th key={c} className="px-4 py-3 font-medium">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-edge bg-card">{rows.map(renderRow)}</tbody>
      </table>
    </div>
  );
}
