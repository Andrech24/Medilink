"use client";
import { useEffect, useState } from 'react';
import { api, post, patch } from '../../lib/api';
import { DataTable, statusCell } from '../../components/DataTable';
import { JsonBox } from '../../components/JsonBox';

export default function RecursosPage(){
 const [resources,setResources]=useState<any[]>([]);
 const [requests,setRequests]=useState<any[]>([]);
 const [result,setResult]=useState<any>(null);
 async function load(){ setResources(await api('/recursos')); setRequests(await api('/recursos/solicitudes')); }
 useEffect(()=>{load()},[]);
 async function concurrency(){ const r=await post('/simulaciones/concurrencia-camas',{}); setResult(r); await load(); }
 async function release(code:string){ const r=await patch(`/recursos/${code}/liberar`,{}); setResult(r); await load(); }
 return <div className="space-y-6">
  <section className="glass p-6"><p className="text-sm font-black uppercase tracking-[0.2em] text-amber-600">Recursos</p><h1 className="page-title">Disponibilidad hospitalaria</h1><p className="page-subtitle">Consulta y libera camas, quirofanos y especialistas disponibles.</p><div className="mt-5 flex flex-wrap gap-3"><button className="btn" onClick={concurrency}>Simular dos ambulancias</button></div></section>
  <section className="grid gap-3 md:grid-cols-3"><div className="metric"><p className="metric-label">Recursos</p><p className="metric-value">{resources.length}</p></div><div className="metric"><p className="metric-label">Solicitudes</p><p className="metric-value">{requests.length}</p></div><div className="metric"><p className="metric-label">En espera</p><p className="metric-value">{requests.filter(r=>r.status==='WAITING').length}</p></div></section>
  <section className="card"><h2 className="text-xl font-black text-slate-950">Inventario de recursos</h2><DataTable rows={resources} columns={[{key:'code',label:'Codigo'},{key:'type',label:'Tipo'},{key:'hospital',label:'Hospital',render:r=>r.hospital?.code},{key:'status',label:'Estado',render:statusCell('status')},{key:'release',label:'Liberar',render:r=><button className="btn-red" onClick={()=>release(r.code)}>Liberar</button>}]}/></section>
  <section className="card"><h2 className="text-xl font-black text-slate-950">Solicitudes en cola</h2><DataTable rows={requests} columns={[{key:'requesterNodeId',label:'Unidad'},{key:'lamportTimestamp',label:'Turno'},{key:'status',label:'Estado',render:statusCell('status')},{key:'resource',label:'Recurso',render:r=>r.resource?.code},{key:'priorityReason',label:'Detalle'}]}/></section>
  {result&&<section className="card"><h2 className="text-xl font-black text-slate-950">Resultado</h2><JsonBox data={result}/></section>}
 </div>
}
