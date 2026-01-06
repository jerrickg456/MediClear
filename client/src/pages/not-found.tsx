import { Link } from "wouter";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50">
      <div className="bg-white p-12 rounded-2xl shadow-xl shadow-slate-200/50 text-center max-w-md mx-4">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-10 h-10 text-red-500" />
        </div>
        <h1 className="text-4xl font-display font-bold text-slate-900 mb-4">404</h1>
        <p className="text-slate-500 mb-8">The page you're looking for doesn't seem to exist.</p>
        <Link href="/">
          <button className="w-full py-3 px-6 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors">
            Return Home
          </button>
        </Link>
      </div>
    </div>
  );
}
