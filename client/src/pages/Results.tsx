import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Header } from "@/components/Header";
import { 
  ArrowLeft, 
  BookOpen, 
  Activity, 
  AlertTriangle, 
  HelpCircle, 
  CheckCircle2, 
  ExternalLink,
  ClipboardList,
  Stethoscope
} from "lucide-react";
import { motion } from "framer-motion";
import type { AnalysisResponse } from "@shared/schema";

export default function Results() {
  const [data, setData] = useState<AnalysisResponse | null>(null);
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Retrieve data from local storage (passed from form submission)
    const stored = localStorage.getItem("lastAnalysis");
    if (!stored) {
      setLocation("/analyze");
      return;
    }
    setData(JSON.parse(stored));
  }, [setLocation]);

  if (!data) return null;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Header />

      <main className="container mx-auto px-4 sm:px-6 py-8">
        <Link href="/analyze" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Analyze another report
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content Column */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Mode Indicator */}
            <div className="flex items-center gap-3 mb-2">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                data.mode === 'patient' 
                  ? 'bg-primary/10 text-primary border border-primary/20' 
                  : 'bg-secondary/10 text-secondary border border-secondary/20'
              }`}>
                {data.mode === 'patient' ? 'Patient View' : 'Clinician View'}
              </span>
              <span className="text-sm text-slate-400">Analysis generated on {new Date().toLocaleDateString()}</span>
            </div>

            {/* CONDITIONAL RENDERING BASED ON MODE */}
            {data.mode === "patient" ? (
              <>
                {/* 1. Simple Explanation Card */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="bg-primary/10 p-2.5 rounded-xl">
                      <BookOpen className="w-6 h-6 text-primary" />
                    </div>
                    <h2 className="text-2xl font-display font-bold text-slate-900">Simple Explanation</h2>
                  </div>
                  <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed">
                    <p>{data.simpleExplanation}</p>
                  </div>
                </motion.div>

                {/* 2. Red Flags / Warnings (Only if exist) */}
                {data.redFlags && data.redFlags.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-red-50 rounded-2xl p-6 md:p-8 border border-red-100"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <AlertTriangle className="w-6 h-6 text-red-600" />
                      <h2 className="text-xl font-display font-bold text-red-900">Attention Needed</h2>
                    </div>
                    <ul className="space-y-3">
                      {data.redFlags.map((flag, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-red-800">
                          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                          <span>{flag}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}

                {/* 3. What It Means */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="bg-cyan-100 p-2.5 rounded-xl">
                      <Activity className="w-6 h-6 text-cyan-600" />
                    </div>
                    <h2 className="text-xl font-display font-bold text-slate-900">What This Means For You</h2>
                  </div>
                  <p className="text-slate-600 leading-relaxed whitespace-pre-line">{data.whatItMeans}</p>
                </motion.div>
              </>
            ) : (
              // CLINICIAN MODE LAYOUT
              <>
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="bg-secondary/10 p-2.5 rounded-xl">
                      <ClipboardList className="w-6 h-6 text-secondary" />
                    </div>
                    <h2 className="text-2xl font-display font-bold text-slate-900">Clinical Summary</h2>
                  </div>
                  <ul className="space-y-3">
                    {data.summaryBullets?.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-slate-700">
                        <CheckCircle2 className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>

                {/* Critical Values */}
                {data.criticalValues && data.criticalValues.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-rose-50 rounded-2xl p-6 border border-rose-100"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <AlertTriangle className="w-5 h-5 text-rose-600" />
                      <h3 className="text-lg font-bold text-rose-900">Critical Values</h3>
                    </div>
                    <div className="grid gap-2">
                      {data.criticalValues.map((val, idx) => (
                        <div key={idx} className="bg-white/60 p-3 rounded border border-rose-100 text-rose-800 font-mono text-sm font-medium">
                          {val}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
                
                {/* Next Steps */}
                 <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100"
                >
                  <h3 className="text-lg font-bold text-slate-900 mb-4">Suggested Workup / Next Steps</h3>
                  <div className="space-y-2">
                    {data.suggestedNextSteps?.map((step, idx) => (
                       <div key={idx} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                         <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-200 text-slate-600 text-xs font-bold shrink-0">{idx + 1}</span>
                         <span className="text-slate-700 font-medium">{step}</span>
                       </div>
                    ))}
                  </div>
                </motion.div>
              </>
            )}

            {/* Citations / Sources (Common) */}
            {data.citations && data.citations.length > 0 && (
              <div className="pt-8 border-t border-slate-200">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Medical References</h3>
                <div className="grid gap-3">
                  {data.citations.map((cite, idx) => (
                    <a 
                      key={idx} 
                      href={cite.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-4 bg-white rounded-xl border border-slate-200 hover:border-primary/50 hover:shadow-md transition-all group"
                    >
                      <span className="font-medium text-slate-700 group-hover:text-primary transition-colors">{cite.source}</span>
                      <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-primary" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar / Questions (Right Column) */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Questions for Doctor (Patient Mode) */}
            {data.mode === "patient" && data.questionsForDoctor && (
               <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-gradient-to-br from-primary to-blue-600 rounded-2xl p-6 text-white shadow-lg shadow-primary/25"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                    <HelpCircle className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold">Ask Your Doctor</h3>
                </div>
                <div className="space-y-4">
                  {data.questionsForDoctor.map((q, idx) => (
                    <div key={idx} className="bg-white/10 rounded-lg p-3 backdrop-blur-sm border border-white/10 hover:bg-white/20 transition-colors cursor-default">
                      <p className="text-sm font-medium leading-relaxed">{q}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Disclaimer Box */}
            <div className="bg-slate-100 rounded-xl p-6 border border-slate-200">
              <div className="flex items-center gap-2 mb-3 text-slate-500">
                <Stethoscope className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Disclaimer</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                This analysis is generated by AI and is for educational purposes only. It may contain errors. Do not rely on this information for medical decisions. Always consult a qualified healthcare professional.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
