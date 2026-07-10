import './globals.css';
import Link from 'next/link';

export const metadata = { title: 'MediLink', description: 'Sistema distribuido de urgencias medicas' };

const nav = [
  ['Inicio','/'], ['Operador 911','/operador'], ['Ambulancia','/paramedico'], ['Hospital','/hospital'], ['Recursos','/recursos'], ['Demo','/simulaciones']
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body>
    <main className="min-h-screen">
      <header className="topbar">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <span className="brand-mark">ML</span>
            <span>
              <span className="block text-2xl font-black tracking-tight text-slate-950">Medi<span className="text-sky-600">Link</span></span>
              <span className="block text-xs font-bold uppercase tracking-widest text-slate-400">Urgencias medicas</span>
            </span>
          </Link>
          <nav className="flex flex-wrap gap-2">{nav.map(([label,href]) => <Link key={href} href={href} className="nav-pill">{label}</Link>)}</nav>
        </div>
      </header>
      <section className="shell">{children}</section>
    </main>
  </body></html>;
}
