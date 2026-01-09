import { motion } from "framer-motion";
import { useState } from "react";
import { 
  BookOpen, 
  Activity, 
  AlertTriangle, 
  HelpCircle, 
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
import { WhyItMatters } from "./WhyItMatters";
import { VoicePlayer } from "./VoicePlayer";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

interface PatientViewProps {
  data: AnalysisResponse;
  reportText: string;
}

export function PatientView({ data, reportText }: PatientViewProps) {
  const { toast } = useToast();

  const handleSendMessage = async (question: string, history: any[]) => {
    try {
      const response = await fetch(api.reports.chat.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "patient",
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
        {/* Risk Meter & Voice Player */}
        {data.healthScore?.riskLevel && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <RiskMeter riskLevel={data.healthScore.riskLevel} score={data.healthScore.score} />
            <VoicePlayer text={`${data.simpleExplanation} ${data.whatItMeans}`} />
          </motion.div>
        )}

        {/* Complexity & AI Reasoning (if available) */}
        {data.complexityScore && data.reasoning && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-purple-950/40 rounded-xl p-4 border border-purple-500/40"
          >
            <div className="flex items-center gap-2 mb-2">
              <Brain className="w-5 h-5 text-purple-300" />
              <span className="font-semibold text-purple-100">
                Report Complexity: {data.complexityScore}/10
              </span>
            </div>
            <details className="text-sm text-purple-100/90">
              <summary className="cursor-pointer hover:text-purple-50 font-medium">
                How we analyzed this
              </summary>
              <p className="mt-2 text-purple-100/90">{data.reasoning}</p>
            </details>
          </motion.div>
        )}

        {/* Uncertainties / Information Gaps */}
        {data.uncertainties && data.uncertainties.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-amber-950/40 rounded-xl p-4 border border-amber-500/40"
          >
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-5 h-5 text-amber-300" />
              <span className="font-semibold text-amber-100">What's Missing</span>
            </div>
            <ul className="space-y-2">
              {data.uncertainties.map((uncertainty, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-amber-100">
                  <span className="mt-1.5 w-1 h-1 rounded-full bg-amber-400 shrink-0" />
                  <span>{uncertainty}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* 1. Simple Explanation Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900/80 rounded-2xl p-6 md:p-8 shadow-lg shadow-slate-950/60 border border-slate-800"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-primary/20 p-2.5 rounded-xl">
              <BookOpen className="w-6 h-6 text-primary" />
            </div>
            <h2 className="text-2xl font-display font-bold text-slate-50">Simple Explanation</h2>
          </div>
          <div className="prose prose-invert max-w-none text-slate-100/90 leading-relaxed">
            <p>{data.simpleExplanation}</p>
          </div>
        </motion.div>

        {/* 2. Red Flags / Warnings (Only if exist) */}
        {data.redFlags && data.redFlags.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-rose-950/40 rounded-2xl p-6 md:p-8 border border-rose-500/40"
          >
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-rose-300" />
              <h2 className="text-xl font-display font-bold text-rose-100">Attention Needed</h2>
            </div>
            <ul className="space-y-3">
              {data.redFlags.map((flag, idx) => (
                <li key={idx} className="flex items-start gap-3 text-rose-100">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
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
          className="bg-slate-900/80 rounded-2xl p-6 md:p-8 shadow-lg shadow-slate-950/60 border border-slate-800"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-cyan-950/40 p-2.5 rounded-xl">
              <Activity className="w-6 h-6 text-cyan-300" />
            </div>
            <h2 className="text-xl font-display font-bold text-slate-50">What This Means For You</h2>
          </div>
          <p className="text-slate-100/90 leading-relaxed whitespace-pre-line">{data.whatItMeans}</p>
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
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Medical References</h3>
            <div className="grid gap-3">
              {data.citations.map((cite, idx) => {
                const trustBadges = {
                  "clinical-guideline": { label: "Clinical Guideline", color: "bg-green-100 text-green-700 border-green-200" },
                  "medical-literature": { label: "Medical Literature", color: "bg-blue-100 text-blue-700 border-blue-200" },
                  "textbook": { label: "Medical Textbook", color: "bg-purple-100 text-purple-700 border-purple-200" },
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

      {/* Sidebar (Right Column) */}
      <div className="lg:col-span-1 space-y-6">
        {/* Health Score */}
        {data.healthScore && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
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
          transition={{ delay: 0.2 }}
        >
          <ChatBox
            mode="patient"
            reportContext={reportText}
            onSendMessage={handleSendMessage}
          />
        </motion.div>

        {/* Questions for Doctor */}
        {data.questionsForDoctor && (
           <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-primary/20 to-cyan-500/20 rounded-2xl p-6 border border-primary/40 shadow-lg shadow-primary/20 backdrop-blur-sm"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-primary/30 p-2.5 rounded-lg backdrop-blur-sm border border-primary/40">
                <HelpCircle className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-50">Ask Your Doctor</h3>
                <p className="text-xs text-slate-400 mt-1">Important questions to discuss</p>
              </div>
            </div>
            <div className="space-y-3">
              {data.questionsForDoctor.map((q, idx) => (
                <motion.div 
                  key={idx} 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + idx * 0.1 }}
                  whileHover={{ scale: 1.02, x: 4 }}
                  className="bg-slate-900/60 rounded-lg p-4 backdrop-blur-sm border border-slate-700 hover:border-primary/50 hover:bg-slate-900/80 transition-all duration-200 cursor-pointer group"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold shrink-0 mt-0.5 group-hover:bg-primary/30 transition-colors">
                      {idx + 1}
                    </span>
                    <p className="text-sm font-medium leading-relaxed text-slate-100 group-hover:text-slate-50 transition-colors">{q}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        <DisclaimerBox />
      </div>
    </div>
  );
}
