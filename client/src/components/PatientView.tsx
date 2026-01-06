import { motion } from "framer-motion";
import { 
  BookOpen, 
  Activity, 
  AlertTriangle, 
  HelpCircle, 
  ExternalLink 
} from "lucide-react";
import type { AnalysisResponse } from "@shared/schema";
import { DisclaimerBox } from "./DisclaimerBox";

interface PatientViewProps {
  data: AnalysisResponse;
}

export function PatientView({ data }: PatientViewProps) {
  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Main Content Column */}
      <div className="lg:col-span-2 space-y-6">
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

        {/* Citations / Sources */}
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

      {/* Sidebar (Right Column) */}
      <div className="lg:col-span-1 space-y-6">
        {/* Questions for Doctor */}
        {data.questionsForDoctor && (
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

        <DisclaimerBox />
      </div>
    </div>
  );
}
