"use client";
import { useState } from 'react';
import { post } from '../../lib/api';
import { JsonBox } from '../../components/JsonBox';

export default function SimulacionesPage(){
 const [result,setResult]=useState<any>(null); const [loading,setLoading]=useState('');
 async function run(name:string,path:string){ setLoading(name); try{ setResult(await post(path,{})); } finally{ setLoading(''); } }
 const sims=[['Emergencia completa','/simulaciones/emergencia-completa','911 - Ambulancia - Signos - Cama - Hospital','Crea un flujo completo con datos de prueba.'],['Concurrencia de camas','/simulaciones/concurrencia-camas','AMB-042 y AMB-015 piden la misma UCI','Genera solicitudes y deja una unidad en espera.'],['Fallo lider','/simulaciones/fallo-coordinador','Coordinador cae y se elige reemplazo','Simula continuidad operativa.']];
 return <div className="space-y-6"><section className="glass p-6"><p className="text-sm font-black uppercase tracking-[0.2em] text-sky-600">Demo</p><h1 className="page-title">Acciones rapidas</h1><p className="page-subtitle">Genera casos de prueba para usar la aplicacion sin llenar todo manualmente.</p></section><section className="grid gap-4 md:grid-cols-3">
  {sims.map(([name,path,flow,desc],i)=><button key={name} className="card text-left transition hover:-translate-y-1 hover:border-sky-300" onClick={()=>run(name,path)}><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-600 font-black text-white">{i+1}</span><h2 className="text-xl font-black text-slate-950">{name}</h2><p className="mt-2 text-sky-700">{flow}</p><p className="mt-2 text-sm text-slate-500">{desc}</p></button>)}
 </section>{loading&&<section className="card border-sky-300"><p className="font-bold text-sky-700">Ejecutando {loading}...</p></section>}{result&&<section className="card"><h2 className="text-xl font-black text-slate-950">Resultado</h2><JsonBox data={result}/></section>}</div>
}
