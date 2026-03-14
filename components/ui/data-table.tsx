interface DataTableProps<T> {
  data: T[];
  columns: Array<{ key: keyof T; label: string; render?: (item: T) => React.ReactNode }>;
  emptyMessage: string;
}

export function DataTable<T extends { id: string }>({ data, columns, emptyMessage }: DataTableProps<T>) {
  if (!data.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-8 text-center text-sm text-slate-500 shadow-inner">
        {emptyMessage}
      </div>
    );
  }

  const isNumericColumn = (label: string) => /amount|value|emi|rate|balance|coverage|premium|qty|quantity|price/i.test(label);

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-[0_10px_40px_rgba(15,23,42,0.06)]">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-[#f4f7ff]">
          <tr className="text-[11px] uppercase tracking-wide text-slate-600">
            {columns.map((column) => (
              <th key={String(column.key)} className="px-5 py-3.5 font-semibold">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item, idx) => (
            <tr
              key={item.id}
              className={`border-t border-slate-100 transition ${
                idx % 2 === 0 ? "bg-white" : "bg-slate-50/60"
              } hover:bg-[#eef6ff]`}
            >
              {columns.map((column) => {
                const raw = item[column.key];
                const numeric = typeof raw === "number" || isNumericColumn(column.label);
                return (
                  <td
                    key={String(column.key)}
                    className={`px-5 py-3.5 text-slate-700 ${numeric ? "text-right tabular-nums font-semibold" : "text-left"}`}
                  >
                    {column.render ? column.render(item) : String(raw ?? "-")}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
