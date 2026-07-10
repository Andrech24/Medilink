"use client";
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { makeSocket } from '../../lib/socket';
import { DataTable, statusCell } from '../../components/DataTable';

export default function MonitorPage(){
 const [events,setEvents]=useState<any[]>([]);
 const [messages,setMessages]=useState<any[]>([]);
 const [nodes,setNodes]=useState<any[]>([]);
 const [live,setLive]=useState<string[]>([]);
 async function load(){ setEvents(await api('/eventos/orden-causal')); setMessages(await api('/mensajes')); setNodes(await api('/nodos')); }
 useEffect(()=>{ load(); const s=makeSocket(); const names=['distributed.event.created','distributed.message.created','node.status.changed','leader.elected','resource.assigned','emergency.updated']; for(const n of names) s.on(n,()=>{ setLive(v=>[`${new Date().toLocaleTimeString()} ${n}`, ...v].slice(0,8)); load(); }); return ()=>{s.disconnect();}; },[]);
 return <div className="space-y-6">
  <section className="glass p-6"><p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-300">Observabilidad distribuida</p><h1 className="page-title">Monitor de nodos, mensajes y Lamport</h1><p className="page-subtitle">Esta es la pantalla clave para defender la materia: muestra nodos autonomos, mensajes entre origen y destino, eventos ordenados y relojes logicos.</p><div className="mt-5 grid gap-3 md:grid-cols-4"><div className="metric"><p className="metric-label">Nodos</p><p className="metric-value">{nodes.length}</p></div><div className="metric"><p className="metric-label">Eventos</p><p className="metric-value">{events.length}</p></div><div className="metric"><p className="metric-label">Mensajes</p><p className="metric-value">{messages.length}</p></div><div className="metric"><p className="metric-label">Lider</p><p className="mt-2 text-lg font-black text-cyan-200">{nodes.find(n=>n.isLeader)?.code || 'Sin lider'}</p></div></div></section>
  <section className="card"><h2 className="text-xl font-black text-white">Actualizaciones WebSocket en vivo</h2><p className="mb-3 text-sm text-slate-400">Cuando ejecutes una simulacion, esta lista se actualiza sin recargar la pagina.</p><ul className="space-y-2 text-sm text-slate-300">{(live.length?live:['Esperando eventos en tiempo real...']).map((l,i)=><li className="rounded-xl border border-white/10 bg-white/5 px-3 py-2" key={i}>{l}</li>)}</ul></section>
  <section className="card"><h2 className="text-xl font-black text-white">Nodos y relojes Lamport</h2><p className="mb-4 text-sm text-slate-400">Cada nodo conserva su propio Li. Al enviar o recibir mensajes cambia el reloj.</p><DataTable rows={nodes} columns={[{key:'code',label:'Nodo'},{key:'type',label:'Tipo'},{key:'status',label:'Estado',render:statusCell('status')},{key:'lamportTime',label:'Li'},{key:'isLeader',label:'Lider',render:r=>r.isLeader?'SI':''}]}/></section>
  <section className="card"><h2 className="text-xl font-black text-white">Eventos en orden causal</h2><DataTable rows={events} columns={[{key:'lamportTimestamp',label:'TS'},{key:'nodeId',label:'Nodo'},{key:'eventType',label:'Evento'},{key:'code',label:'Codigo'}]}/></section>
  <section className="card"><h2 className="text-xl font-black text-white">Mensajes entre nodos</h2><DataTable rows={messages} columns={[{key:'lamportTimestamp',label:'TS'},{key:'originNodeId',label:'Origen'},{key:'destinationNodeId',label:'Destino'},{key:'type',label:'Tipo'},{key:'status',label:'Estado',render:statusCell('status')},{key:'code',label:'Codigo'}]}/></section>
 </div>
}
