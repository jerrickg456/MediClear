import { Header } from "@/components/Header";
import { useReports } from "@/hooks/use-reports";
import { FileText, Clock, ChevronRight, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function History() {
  const { data: reports, isLoading, error } = useReports();

  return (
    <div className="min-h-screen bg-slate-950 text-foreground">
      <Header />
      
      <main className="container mx-auto px-4 sm:px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-display font-bold text-slate-50">Analysis History</h1>
            <Link href="/analyze">
              <button className="text-sm font-medium text-primary hover:underline">
                Analyze new report
              </button>
            </Link>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
              <p className="text-slate-400">Loading your past reports...</p>
            </div>
          ) : error ? (
            <div className="bg-red-900/30 text-red-200 p-4 rounded-lg border border-red-800/60">
              Failed to load history. Please try again later.
            </div>
          ) : reports?.length === 0 ? (
            <div className="text-center py-20 bg-slate-900/70 rounded-2xl border border-slate-800 shadow-sm">
              <div className="bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-bold text-slate-50 mb-2">No reports yet</h3>
              <p className="text-slate-400 mb-6">Upload your first medical report to get started.</p>
              <Link href="/analyze">
                <button className="px-6 py-2 rounded-lg bg-primary text-white font-medium hover:bg-primary/90 transition-colors">
                  Start Analysis
                </button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-4">
              {reports?.map((report, idx) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                    className="bg-slate-900/70 rounded-xl p-5 border border-slate-800 shadow-sm hover:shadow-lg hover:border-primary/40 transition-all cursor-default group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center group-hover:bg-primary/15 transition-colors">
                        <FileText className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-50 group-hover:text-primary transition-colors">
                          Report Analysis #{report.id}
                        </h4>
                        <div className="flex items-center gap-4 mt-1">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            report.mode === 'patient' 
                              ? 'bg-green-50 text-green-700' 
                              : 'bg-indigo-50 text-indigo-700'
                          }`}>
                            {report.mode === 'patient' ? 'Patient View' : 'Clinician View'}
                          </span>
                          <span className="flex items-center text-xs text-slate-400">
                            <Clock className="w-3 h-3 mr-1" />
                            {new Date(report.createdAt || "").toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    {/* In a real app, this button would link to /results/:id to view the saved analysis */}
                    <button className="p-2 text-slate-300 hover:text-primary transition-colors">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
