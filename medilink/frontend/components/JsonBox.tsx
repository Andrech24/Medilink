export function JsonBox({ data }: { data: unknown }) {
  return <pre className="max-h-80 overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-cyan-100">{JSON.stringify(data, null, 2)}</pre>;
}
