import Link from 'next/link';

const actions = [
  ['Operador 911','Registrar emergencia','/operador','Crear caso y despachar ambulancia.'],
  ['Ambulancia','Atender traslado','/paramedico','Aceptar caso y enviar signos vitales.'],
  ['Hospital','Preparar recepcion','/hospital','Reservar cama, quirofano o especialista.'],
  ['Recursos','Ver disponibilidad','/recursos','Controlar camas y recursos criticos.'],
];

export default function Home() {
  return <div className="space-y-8">
    <section className="glass overflow-hidden">
      <div className="grid lg:grid-cols-[1fr_.95fr]">
        <div className="p-8 lg:p-10">
          <p className="text-sm font-black uppercase tracking-[0.25em] text-sky-600">MediLink</p>
          <h1 className="mt-4 max-w-2xl text-5xl font-black tracking-tight text-slate-950 lg:text-6xl">Gestion de urgencias medicas en tiempo real</h1>
          <p className="mt-5 max-w-xl text-lg text-slate-600">Coordina llamadas 911, ambulancias, paramedicos y hospitales desde una sola aplicacion.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/operador" className="btn">Crear emergencia</Link>
            <Link href="/simulaciones" className="btn-secondary">Ejecutar demo</Link>
          </div>
        </div>
        <div className="relative min-h-[410px] bg-sky-50">
          <div className="map-grid absolute inset-0"></div>
          <div className="route-line left-[17%] top-[39%] w-[48%] rotate-[18deg]"></div>
          <div className="route-line left-[52%] top-[55%] w-[30%] -rotate-[24deg] bg-teal-400"></div>
          <div className="node-dot left-[12%] top-[29%] border-rose-300 text-rose-600">911</div>
          <div className="node-dot left-[43%] top-[45%] border-sky-300 text-sky-600">AMB</div>
          <div className="node-dot right-[13%] top-[31%] border-teal-300 text-teal-600">H</div>
          <div className="absolute bottom-6 left-6 right-6 rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-xl">
            <p className="text-xs font-black uppercase tracking-wide text-slate-400">Caso recomendado</p>
            <p className="mt-2 text-xl font-black text-slate-950">Infarto agudo - prioridad critica</p>
            <p className="text-sm text-slate-500">AMB-UIO-042 hacia Hospital HNHU</p>
          </div>
        </div>
      </div>
    </section>
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {actions.map(([title,cta,href,desc]) => <Link href={href} key={href} className="card transition hover:-translate-y-1 hover:border-sky-300"><p className="text-sm font-bold uppercase tracking-wide text-sky-600">{title}</p><h2 className="mt-2 text-2xl font-black text-slate-950">{cta}</h2><p className="mt-2 text-sm text-slate-500">{desc}</p></Link>)}
    </section>
  </div>;
}
