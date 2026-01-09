import { motion } from "framer-motion";
import { 
  CheckCircle2, 
  AlertTriangle, 
  ClipboardList,
  ExternalLink,
  Brain,
  AlertCircle
} from "lucide-react";
import type { AnalysisResponse } from "@shared/schema";
import { DisclaimerBox } from "./DisclaimerBox";
import { ChatBox } from "./ui/ChatBox";
import { HealthScore } from "./HealthScore";
import { LabValuesChart } from "./LabValuesChart";
import { BodyDiagram } from "./BodyDiagram";
import { RiskMeter } from "./RiskMeter";
import { VoicePlayer } from "./VoicePlayer";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

interface ClinicianViewProps {
  data: AnalysisResponse;
  reportText: string;
}

export function ClinicianView({ data, reportText }: ClinicianViewProps) {
  const { toast } = useToast();

  const handleSendMessage = async (question: string, history: any[]) => {
    try {
      const response = await fetch(api.reports.chat.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "clinician",
          reportContext: reportText,
          question,
          conversationHistory: history
        })
      });

      if (!response.ok) throw new Error("Failed to get answer");
      const result = await response.json();
      return result.answer;
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get answer. Please try again.",
        variant: "destructive"
      });
      throw error;
    }
  };

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Main Content Column */}
      <div className="lg:col-span-2 space-y-6">
        {/* Risk Meter */}
        {data.healthScore?.riskLevel && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <RiskMeter riskLevel={data.healthScore.riskLevel} score={data.healthScore.score} />
          </motion.div>
        )}

        {/* Clinical Complexity & Reasoning */}
        {data.complexityScore && data.reasoning && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-purple-950/40 rounded-xl p-4 border border-purple-500/40"
          >
            <div className="flex items-center gap-2 mb-2">
              <Brain className="w-5 h-5 text-purple-300" />
              <span className="font-semibold text-purple-100">
                Clinical Complexity: {data.complexityScore}/10
              </span>
            </div>
            <details className="text-sm text-purple-100/90">
              <summary className="cursor-pointer hover:text-purple-50 font-medium">
                Clinical Reasoning Process
              </summary>
              <p className="mt-2 text-purple-100/90">{data.reasoning}</p>
            </details>
          </motion.div>
        )}

        {/* Information Gaps / Uncertainties */}
        {data.uncertainties && data.uncertainties.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-amber-950/40 rounded-xl p-4 border border-amber-500/40"
          >
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-5 h-5 text-amber-300" />
              <span className="font-semibold text-amber-100">Information Gaps</span>
            </div>
            <ul className="space-y-2">
              {data.uncertainties.map((uncertainty, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-amber-100">
                  <span className="mt-1.5 w-1 h-1 rounded-full bg-amber-500 shrink-0" />
                  <span>{uncertainty}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* Clinical Summary */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900/80 rounded-2xl p-6 md:p-8 shadow-lg shadow-slate-950/60 border border-slate-800"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-secondary/20 p-2.5 rounded-xl">
              <ClipboardList className="w-6 h-6 text-secondary" />
            </div>
            <h2 className="text-2xl font-display font-bold text-slate-50">Clinical Summary</h2>
          </div>
          <ul className="space-y-3">
            {data.summaryBullets?.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-3 text-slate-100/90">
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
            className="bg-rose-950/40 rounded-2xl p-6 border border-rose-500/40"
          >
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-5 h-5 text-rose-300" />
              <h3 className="text-lg font-bold text-rose-100">Critical Values</h3>
            </div>
            <div className="grid gap-2">
              {data.criticalValues.map((val, idx) => (
                <div key={idx} className="bg-rose-950/60 p-3 rounded border border-rose-500/60 text-rose-100 font-mono text-sm font-medium">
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
          className="bg-slate-900/80 rounded-2xl p-6 md:p-8 shadow-lg shadow-slate-950/60 border border-slate-800"
        >
          <h3 className="text-lg font-bold text-slate-50 mb-4">Suggested Workup / Next Steps</h3>
          <div className="space-y-2">
            {data.suggestedNextSteps?.map((step, idx) => (
               <div key={idx} className="flex items-start gap-3 p-3 bg-slate-900 rounded-lg border border-slate-700">
                 <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-700 text-slate-100 text-xs font-bold shrink-0">{idx + 1}</span>
                 <span className="text-slate-100 font-medium">{step}</span>
               </div>
            ))}
          </div>
        </motion.div>

        {/* Lab Values Chart */}
        {data.labValues && data.labValues.length > 0 && (
          <LabValuesChart values={data.labValues} />
        )}

        {/* Body Diagram */}
        {data.affectedAreas && data.affectedAreas.length > 0 && (
          <BodyDiagram affectedAreas={data.affectedAreas} />
        )}

        {/* Citations / Sources */}
        {data.citations && data.citations.length > 0 && (
          <div className="pt-8 border-t border-slate-800">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Clinical References</h3>
            <div className="grid gap-3">
              {data.citations.map((cite, idx) => {
                const trustBadges = {
                  "clinical-guideline": { label: "Clinical Guideline", color: "bg-green-100 text-green-700 border-green-200" },
                  "medical-literature": { label: "Peer-Reviewed", color: "bg-blue-100 text-blue-700 border-blue-200" },
                  "textbook": { label: "Clinical Reference", color: "bg-purple-100 text-purple-700 border-purple-200" },
                  "general": { label: "General Reference", color: "bg-slate-100 text-slate-700 border-slate-200" }
                };
                const trust = trustBadges[cite.trustScore || "general"];

                return (
                  <a 
                    key={idx} 
                    href={cite.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-4 bg-slate-900/80 rounded-xl border border-slate-700 hover:border-primary/50 hover:shadow-md transition-all group"
                  >
                    <div className="flex-1">
                      <span className="font-medium text-slate-100 group-hover:text-primary transition-colors block mb-1">
                        {cite.source}
                      </span>
                      {cite.trustScore && (
                        <span className={`inline-block text-xs px-2 py-0.5 rounded border ${trust.color}`}>
                          {trust.label}
                        </span>
                      )}
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-primary ml-2 shrink-0" />
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Sidebar */}
      <div className="lg:col-span-1 space-y-6">
        {/* Health Score */}
        {data.healthScore && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <HealthScore
              score={data.healthScore.score}
              category={data.healthScore.category}
              insights={data.healthScore.insights}
            />
          </motion.div>
        )}

        {/* Interactive Chat */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <ChatBox
            mode="clinician"
            reportContext={reportText}
            onSendMessage={handleSendMessage}
          />
        </motion.div>

        <DisclaimerBox />
      </div>
    </div>
  );
}
