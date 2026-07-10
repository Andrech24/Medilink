export function StatusBadge({ value }: { value?: string }) {
  const v = value || 'N/A';
  const color = v.includes('CAIDO') || v.includes('CRIT') || v.includes('CANCEL') ? 'bg-rose-50 text-rose-700 border-rose-200' : v.includes('DISP') || v.includes('LIBER') || v.includes('GRANTED') ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : v.includes('WAIT') || v.includes('PENDING') || v.includes('ASIGN') ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-sky-50 text-sky-700 border-sky-200';
  return <span className={`badge border ${color}`}>{v}</span>;
}
