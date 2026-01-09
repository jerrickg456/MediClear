import { Link, useLocation } from "wouter";
import { Stethoscope, Activity, FileText } from "lucide-react";

export function Header() {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800 bg-slate-950/90 backdrop-blur-xl supports-[backdrop-filter]:bg-slate-950/80">
      <div className="container mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group cursor-pointer transition-opacity hover:opacity-80">
          <div className="bg-primary/15 p-2 rounded-lg group-hover:bg-primary/25 transition-colors border border-primary/30">
            <Stethoscope className="w-6 h-6 text-primary" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-slate-50">
            Medi<span className="text-primary">Clear</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link href="/" className={`text-sm font-medium transition-colors hover:text-primary ${location === '/' ? 'text-primary' : 'text-slate-300'}`}>
            Home
          </Link>
          <Link href="/analyze" className={`text-sm font-medium transition-colors hover:text-primary ${location === '/analyze' ? 'text-primary' : 'text-slate-300'}`}>
            Analyze Report
          </Link>
          <Link href="/history" className={`text-sm font-medium transition-colors hover:text-primary ${location === '/history' ? 'text-primary' : 'text-slate-300'}`}>
            History
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          <Link href="/analyze">
            <button className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium shadow-lg shadow-primary/35 hover:shadow-xl hover:shadow-primary/45 hover:-translate-y-0.5 transition-all duration-200">
              <Activity className="w-4 h-4" />
              New Analysis
            </button>
          </Link>
        </div>
      </div>
    </header>
  );
}
