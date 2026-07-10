"use client";
import { useEffect, useState } from 'react';
import { api, patch, post } from '../../lib/api';
import { DataTable, statusCell } from '../../components/DataTable';
import { JsonBox } from '../../components/JsonBox';

export default function ParamedicoPage(){
  const [emergencies,setEmergencies]=useState<any[]>([]);
  const [patients,setPatients]=useState<any[]>([]);
  const [result,setResult]=useState<any>(null);
  const [offline,setOffline]=useState(false);
  const [pending,setPending]=useState<any[]>([]);
  const [emergencyId,setEmergencyId]=useState('');
  const [patientId,setPatientId]=useState('');
  const [node,setNode]=useState('PARA-UIO-042');
  const [vitals,setVitals]=useState({heartRate:110,bloodPressure:'90/60',oxygenSaturation:88,temperature:36.8,notes:'Dolor toracico'});
  async function load(){ const e=await api('/emergencias'); setEmergencies(e); setPatients(await api('/pacientes')); setPending(JSON.parse(localStorage.getItem('medilink_offline_vitals')||'[]')); }
  useEffect(()=>{load()},[]);
  async function accept(){ const e=emergencies.find(x=>x.id===emergencyId); if(!e?.ambulanceNodeId) return alert('La emergencia no tiene ambulancia asignada'); const r=await post(`/ambulancias/${e.ambulanceNodeId}/aceptar-despacho`, {emergencyId}); setResult(r); await load(); }
  async function sendVitals(payload:any){ const r=await patch(`/pacientes/${payload.patientId}/signos-vitales`, payload.body); setResult(r); await load(); }
  async function saveVitals(){ const payload={patientId, body:{...vitals, emergencyId, paramedicNodeCode:node}}; if(offline){ const arr=[...pending,payload]; localStorage.setItem('medilink_offline_vitals',JSON.stringify(arr)); setPending(arr); setResult({modo:'offline',mensaje:'Guardado localmente como PENDIENTE_SYNC',payload}); } else await sendVitals(payload); }
  async function sync(){ for(const p of pending) await sendVitals(p); localStorage.removeItem('medilink_offline_vitals'); setPending([]); setOffline(false); }
  return <div className="space-y-6">
    <section className="glass p-6"><p className="text-sm font-black uppercase tracking-[0.2em] text-sky-600">Ambulancia</p><h1 className="page-title">Traslado prehospitalario</h1><p className="page-subtitle">Acepta despachos, actualiza signos vitales y sincroniza cambios cuando recuperes conexion.</p><div className="mt-5 grid gap-3 md:grid-cols-4"><div className="metric"><p className="metric-label">Conexion</p><p className={`mt-2 text-2xl font-black ${offline?'text-amber-500':'text-emerald-600'}`}>{offline?'OFFLINE':'ONLINE'}</p></div><div className="metric"><p className="metric-label">Pendientes</p><p className="metric-value">{pending.length}</p></div><div className="metric"><p className="metric-label">Unidad</p><p className="mt-2 text-lg font-black text-sky-600">{node}</p></div><div className="metric"><p className="metric-label">Casos</p><p className="metric-value">{emergencies.length}</p></div></div></section>
    <div className="grid gap-6 lg:grid-cols-[.9fr_1.1fr]"><section className="card space-y-3"><h2 className="text-xl font-black text-slate-950">1. Aceptar despacho</h2><label className="block"><span className="label">Emergencia asignada</span><select className="input" value={emergencyId} onChange={e=>{setEmergencyId(e.target.value); const em=emergencies.find(x=>x.id===e.target.value); if(em?.patientId) setPatientId(em.patientId)}}><option value="">Seleccione</option>{emergencies.map(e=><option key={e.id} value={e.id}>{e.code} - {e.status} - {e.ambulanceNodeId}</option>)}</select></label><div className="relative h-52 overflow-hidden rounded-2xl border border-slate-200 bg-sky-50 map-grid"><div className="route-line left-[18%] top-[45%] w-[62%] rotate-12"></div><div className="node-dot left-[12%] top-[35%] border-sky-300 text-sky-600">AMB</div><div className="node-dot right-[14%] top-[48%] border-teal-300 text-teal-600">H</div><div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-white/90 p-3 text-sm text-slate-600">Ruta simulada Quito</div></div><button className="btn" onClick={accept}>Aceptar despacho</button></section>
      <section className="card space-y-3"><h2 className="text-xl font-black text-slate-950">2. Signos vitales</h2><label><span className="label">Paciente</span><select className="input" value={patientId} onChange={e=>setPatientId(e.target.value)}><option value="">Seleccione</option>{patients.map(p=><option key={p.id} value={p.id}>{p.fullName}</option>)}</select></label><label><span className="label">Paramedico</span><select className="input" value={node} onChange={e=>setNode(e.target.value)}><option>PARA-UIO-042</option><option>PARA-UIO-015</option></select></label><div className="grid gap-3 sm:grid-cols-2">{Object.keys(vitals).map(k=><label key={k} className={k==='notes'?'block sm:col-span-2':'block'}><span className="label">{k}</span><input className="input" value={(vitals as any)[k]} onChange={e=>setVitals({...vitals,[k]: k==='notes'||k==='bloodPressure'? e.target.value : Number(e.target.value)})}/></label>)}</div><div className="flex flex-wrap gap-2"><button className={offline?'btn-red':'btn'} onClick={()=>setOffline(!offline)}>{offline?'Desactivar offline':'Activar offline'}</button><button className="btn" onClick={saveVitals}>Guardar signos</button><button className="btn-secondary" onClick={sync} disabled={!pending.length}>Sincronizar ({pending.length})</button></div></section></div>
    <section className="card"><h2 className="text-xl font-black text-slate-950">Emergencias asignadas</h2><DataTable rows={emergencies} columns={[{key:'code',label:'Codigo'},{key:'status',label:'Estado',render:statusCell('status')},{key:'ambulanceNodeId',label:'Ambulancia'},{key:'patient',label:'Paciente',render:r=>r.patient?.fullName}]}/></section>
    {result&&<section className="card"><h2 className="text-xl font-black text-slate-950">Resultado</h2><JsonBox data={result}/></section>}
  </div>
}
