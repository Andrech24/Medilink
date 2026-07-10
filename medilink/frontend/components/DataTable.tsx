import { StatusBadge } from './StatusBadge';

export function DataTable({ rows, columns }: { rows: any[]; columns: { key: string; label: string; render?: (row: any) => React.ReactNode }[] }) {
  if (!rows?.length) return <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">Sin datos por ahora.</div>;
  return <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white"><table className="table"><thead><tr>{columns.map(c => <th className="th" key={c.key}>{c.label}</th>)}</tr></thead><tbody>{rows?.map((r,i) => <tr className="transition hover:bg-sky-50/70" key={r.id || r.code || i}>{columns.map(c => <td className="td" key={c.key}>{c.render ? c.render(r) : String(r[c.key] ?? '')}</td>)}</tr>)}</tbody></table></div>;
}

export function statusCell(key='status') { return (row: any) => <StatusBadge value={row[key]} />; }
