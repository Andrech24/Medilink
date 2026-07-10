"use client";
import { useEffect, useState } from 'react';
import { api, post } from '../../lib/api';
import { DataTable, statusCell } from '../../components/DataTable';
import { JsonBox } from '../../components/JsonBox';

export default function OperadorPage() {
  const [patients,setPatients]=useState<any[]>([]); const [ambulances,setAmbulances]=useState<any[]>([]); const [emergencies,setEmergencies]=useState<any[]>([]); const [result,setResult]=useState<any>(null); const [selected,setSelected]=useState(''); const [ambulance,setAmbulance]=useState('AMB-UIO-042');
  const [form,setForm]=useState({cedula:'1712345678',type:'INFARTO AGUDO',priority:'CRITICA',location:'Av. Amazonas y Naciones Unidas, Quito',description:'Paciente con dolor toracico'});
  async function load(){ setPatients(await api('/pacientes')); setAmbulances(await api('/ambulancias')); setEmergencies(await api('/emergencias')); }
  useEffect(()=>{load()},[]);
  async function create(){ const r=await post('/emergencias/crear', form); setResult(r); setSelected(r.id); await load(); }
  async function assign(){ if(!selected) return; const r=await post(`/emergencias/${selected}/asignar-ambulancia`, {ambulanceNodeCode: ambulance}); setResult(r); await load(); }
  return <div className="space-y-6">
    <section className="glass p-6">
      <p className="text-sm font-black uppercase tracking-[0.2em] text-sky-600">Operador 911</p>
      <h1 className="page-title">Cabina Operador 911</h1>
      <p className="page-subtitle">Registra una llamada, crea el caso y despacha una ambulancia disponible.</p>
      <div className="mt-5 grid gap-3 md:grid-cols-4">
        <div className="metric"><p className="metric-label">Emergencias</p><p className="metric-value">{emergencies.length}</p></div>
        <div className="metric"><p className="metric-label">Ambulancias</p><p className="metric-value">{ambulances.length}</p></div>
        <div className="metric"><p className="metric-label">Pacientes</p><p className="metric-value">{patients.length}</p></div>
        <div className="metric"><p className="metric-label">Proximo paso</p><p className="mt-2 text-lg font-black text-cyan-200">{selected ? 'Asignar unidad' : 'Crear caso'}</p></div>
      </div>
    </section>
    <div className="grid gap-6 lg:grid-cols-[.95fr_1.05fr]"><section className="card space-y-3"><h2 className="text-xl font-black text-slate-950">1. Crear emergencia</h2><p className="text-sm text-slate-500">Completa los datos de la llamada.</p>
      {['cedula','type','priority','location','description'].map(k=><label key={k} className="block"><span className="label">{k}</span><input className="input" value={(form as any)[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}
      <button className="btn" onClick={create}>Crear emergencia</button>
    </section><section className="card space-y-3"><h2 className="text-xl font-black text-slate-950">2. Asignar ambulancia</h2><p className="text-sm text-slate-500">Selecciona el caso y la unidad disponible.</p>
      <label className="block"><span className="label">Emergencia</span><select className="input" value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Seleccione</option>{emergencies.map(e=><option key={e.id} value={e.id}>{e.code} - {e.type}</option>)}</select></label>
      <label className="block"><span className="label">Ambulancia</span><select className="input" value={ambulance} onChange={e=>setAmbulance(e.target.value)}>{ambulances.map(a=><option key={a.nodeCode} value={a.nodeCode}>{a.nodeCode} - {a.status}</option>)}</select></label>
      <div className="relative h-44 overflow-hidden rounded-2xl border border-white/10 bg-slate-950 map-grid">
        <div className="route-line left-[20%] top-[45%] w-[58%] rotate-6"></div>
        <div className="node-dot left-[13%] top-[34%] border-rose-300 text-rose-600">911</div>
        <div className="node-dot left-[48%] top-[50%] border-sky-300 text-sky-600">AMB</div>
        <div className="node-dot right-[12%] top-[28%] border-teal-300 text-teal-600">H</div>
      </div>
      <button className="btn" onClick={assign}>Asignar ambulancia</button>
    </section></div>
    <section className="card"><h2 className="text-xl font-black text-slate-950">Casos activos</h2><DataTable rows={emergencies} columns={[{key:'code',label:'Codigo'},{key:'type',label:'Tipo'},{key:'priority',label:'Prioridad'},{key:'status',label:'Estado',render:statusCell('status')},{key:'ambulanceNodeId',label:'Ambulancia'},{key:'patient',label:'Paciente',render:r=>r.patient?.fullName || 'Sin paciente'}]}/></section>
    {result&&<section className="card"><h2 className="text-xl font-black text-slate-950">Ultima accion</h2><JsonBox data={result}/></section>}
  </div>;
}
