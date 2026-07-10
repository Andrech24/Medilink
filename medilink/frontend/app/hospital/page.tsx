"use client";
import { useEffect, useState } from 'react';
import { api, post, patch } from '../../lib/api';
import { DataTable, statusCell } from '../../components/DataTable';
import { JsonBox } from '../../components/JsonBox';

export default function HospitalPage(){
 const [resources,setResources]=useState<any[]>([]); const [requests,setRequests]=useState<any[]>([]); const [emergencies,setEmergencies]=useState<any[]>([]); const [result,setResult]=useState<any>(null); const [resourceCode,setResourceCode]=useState('REC-CAMA_UCI-HNHU-012'); const [requester,setRequester]=useState('AMB-UIO-042'); const [emergencyId,setEmergencyId]=useState('');
 async function load(){ setResources(await api('/recursos')); setRequests(await api('/recursos/solicitudes')); setEmergencies(await api('/emergencias')); }
 useEffect(()=>{load()},[]);
 async function request(){ const r=await post('/recursos/solicitar',{resourceCode,requesterNodeCode:requester,emergencyId:emergencyId||undefined}); setResult(r); await load(); }
 async function arbitrate(code:string){ const r=await post(`/recursos/${code}/arbitrar`,{}); setResult(r); await load(); }
 async function release(code:string){ const r=await patch(`/recursos/${code}/liberar`,{}); setResult(r); await load(); }
 return <div className="space-y-6">
  <section className="glass p-6"><p className="text-sm font-black uppercase tracking-[0.2em] text-teal-600">Hospital</p><h1 className="page-title">Centro Hospitalario</h1><p className="page-subtitle">Gestiona camas, quirofanos y especialistas para recibir pacientes en camino.</p><div className="mt-5 grid gap-3 md:grid-cols-4"><div className="metric"><p className="metric-label">Recursos</p><p className="metric-value">{resources.length}</p></div><div className="metric"><p className="metric-label">Solicitudes</p><p className="metric-value">{requests.length}</p></div><div className="metric"><p className="metric-label">Camas UCI</p><p className="metric-value">{resources.filter(r=>r.type==='CAMA_UCI').length}</p></div><div className="metric"><p className="metric-label">Casos</p><p className="metric-value">{emergencies.length}</p></div></div></section>
  <section className="card"><h2 className="text-xl font-black text-slate-950">Solicitud rapida</h2><div className="grid gap-3 md:grid-cols-4"><label><span className="label">Recurso</span><select className="input" value={resourceCode} onChange={e=>setResourceCode(e.target.value)}>{resources.map(r=><option key={r.code} value={r.code}>{r.code}</option>)}</select></label><label><span className="label">Solicitante</span><select className="input" value={requester} onChange={e=>setRequester(e.target.value)}><option>AMB-UIO-042</option><option>AMB-UIO-015</option></select></label><label><span className="label">Emergencia</span><select className="input" value={emergencyId} onChange={e=>setEmergencyId(e.target.value)}><option value="">Sin emergencia</option>{emergencies.map(e=><option key={e.id} value={e.id}>{e.code}</option>)}</select></label><div className="flex items-end"><button className="btn" onClick={request}>Solicitar recurso</button></div></div></section>
  <section className="card"><h2 className="text-xl font-black text-slate-950">Inventario hospitalario</h2><DataTable rows={resources} columns={[{key:'code',label:'Codigo'},{key:'type',label:'Tipo'},{key:'hospital',label:'Hospital',render:r=>r.hospital?.code},{key:'status',label:'Estado',render:statusCell('status')},{key:'acciones',label:'Acciones',render:r=><div className="flex flex-wrap gap-2"><button className="btn" onClick={()=>arbitrate(r.code)}>Confirmar</button><button className="btn-red" onClick={()=>release(r.code)}>Liberar</button></div>}]}/></section>
  <section className="card"><h2 className="text-xl font-black text-slate-950">Solicitudes</h2><DataTable rows={requests} columns={[{key:'requesterNodeId',label:'Solicitante'},{key:'lamportTimestamp',label:'Turno'},{key:'status',label:'Estado',render:statusCell('status')},{key:'resource',label:'Recurso',render:r=>r.resource?.code},{key:'priorityReason',label:'Detalle'}]}/></section>
  {result&&<section className="card"><JsonBox data={result}/></section>}
 </div>
}
