import { motion } from "framer-motion";
import { 
  CheckCircle2, 
  AlertTriangle, 
  ClipboardList,
  ExternalLink 
} from "lucide-react";
import type { AnalysisResponse } from "@shared/schema";
import { DisclaimerBox } from "./DisclaimerBox";

interface ClinicianViewProps {
  data: AnalysisResponse;
}

export function ClinicianView({ data }: ClinicianViewProps) {
  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Main Content Column */}
      <div className="lg:col-span-2 space-y-6">
        {/* Clinical Summary */}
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

      {/* Sidebar */}
      <div className="lg:col-span-1 space-y-6">
        <DisclaimerBox />
      </div>
    </div>
  );
}
