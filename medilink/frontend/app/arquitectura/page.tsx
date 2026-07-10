"use client";
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { DataTable, statusCell } from '../../components/DataTable';

export default function ArquitecturaPage(){
  const [evidence,setEvidence]=useState<any>(null);
  const [services,setServices]=useState<any[]>([]);
  const [parallelism,setParallelism]=useState<any>(null);
  const [compliance,setCompliance]=useState<any[]>([]);

  useEffect(()=>{ async function load(){
    setEvidence(await api('/arquitectura/distribuida'));
    setServices(await api('/arquitectura/microservicios'));
    setParallelism(await api('/arquitectura/paralelismo'));
    setCompliance(await api('/arquitectura/cumplimiento'));
  } load(); },[]);

  return <div className="space-y-6">
    <section className="glass p-6">
      <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-300">Evidencia para exposicion</p>
      <h1 className="page-title">Arquitectura Distribuida de MediLink</h1>
      <p className="page-subtitle">Esta pantalla conecta la documentacion del proyecto integrador con el software ejecutable: nodos autonomos, comunicacion REST/WebSocket, relojes de Lamport, exclusion mutua, tolerancia a fallos, microservicios logicos, cloud y paralelismo.</p>
      <div className="mt-5 grid gap-3 md:grid-cols-4"><div className="metric"><p className="metric-label">Cumplimiento</p><p className="metric-value">{compliance.length}</p></div><div className="metric"><p className="metric-label">Servicios</p><p className="metric-value">{services.length}</p></div><div className="metric"><p className="metric-label">Evidencias</p><p className="metric-value">{evidence?.evidenciaDistribuida?.length || 0}</p></div><div className="metric"><p className="metric-label">Paralelismo</p><p className="metric-value">{parallelism?.escenarios?.length || 0}</p></div></div>
    </section>

    <section className="grid gap-4 lg:grid-cols-3">
      <div className="card"><h2 className="text-lg font-black text-white">Ejecucion local</h2><p className="mt-2 text-slate-300">Docker Compose levanta frontend, API y PostgreSQL para demostrar el sistema sin nube pagada.</p><p className="mt-3 text-sm text-cyan-300">Frontend 3000 | API 4000 | Swagger /api/docs</p></div>
      <div className="card"><h2 className="text-lg font-black text-white">Arquitectura objetivo</h2><p className="mt-2 text-slate-300">Los modulos NestJS representan bounded contexts que pueden desplegarse como microservicios en contenedores/Kubernetes.</p></div>
      <div className="card"><h2 className="text-lg font-black text-white">Orden causal</h2><p className="mt-2 text-slate-300">Cada evento y mensaje se registra con timestamp Lamport para explicar el orden en un sistema sin reloj global.</p></div>
    </section>

    <section className="card">
      <h2 className="text-xl font-black text-white">Matriz de cumplimiento</h2>
      <DataTable rows={compliance} columns={[{key:'requisito',label:'Requisito'},{key:'estado',label:'Estado',render:statusCell('estado')},{key:'evidencia',label:'Evidencia'}]}/>
    </section>

    <section className="card">
      <h2 className="text-xl font-black text-white">Por que es un sistema distribuido</h2>
      <DataTable rows={evidence?.evidenciaDistribuida || []} columns={[{key:'caracteristica',label:'Caracteristica'},{key:'implementacion',label:'Implementacion'},{key:'dondeVer',label:'Donde verlo',render:r=>(r.dondeVer || []).join(', ')}]}/>
    </section>

    <section className="card">
      <h2 className="text-xl font-black text-white">Microservicios logicos</h2>
      <DataTable rows={services} columns={[{key:'nombre',label:'Servicio'},{key:'responsabilidad',label:'Responsabilidad'},{key:'endpoints',label:'Endpoints',render:r=>(r.endpoints || []).join(', ')},{key:'persistencia',label:'Persistencia'}]}/>
    </section>

    <section className="card">
      <h2 className="text-xl font-black text-white">Paralelismo y concurrencia</h2>
      <p className="mb-4 text-slate-300">{parallelism?.amdahl}</p>
      <DataTable rows={parallelism?.escenarios || []} columns={[{key:'id',label:'ID'},{key:'nombre',label:'Escenario'},{key:'patron',label:'Patron'},{key:'riesgo',label:'Riesgo'},{key:'mitigacion',label:'Mitigacion'}]}/>
    </section>
  </div>
}
