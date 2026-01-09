import { motion } from "framer-motion";
import { Activity, AlertTriangle, CheckCircle, TrendingUp } from "lucide-react";

interface HealthScoreProps {
  score: number; // 0-100
  category: "excellent" | "good" | "fair" | "poor";
  insights: string[];
}

export function HealthScore({ score, category, insights }: HealthScoreProps) {
  const getColor = () => {
    switch (category) {
      case "excellent": return "text-emerald-300 bg-emerald-950/40 border-emerald-500/40";
      case "good": return "text-cyan-300 bg-cyan-950/40 border-cyan-500/40";
      case "fair": return "text-amber-300 bg-amber-950/40 border-amber-500/40";
      case "poor": return "text-rose-300 bg-rose-950/40 border-rose-500/40";
    }
  };

  const getIcon = () => {
    switch (category) {
      case "excellent": return <CheckCircle className="w-8 h-8 text-green-600" />;
      case "good": return <TrendingUp className="w-8 h-8 text-blue-600" />;
      case "fair": return <Activity className="w-8 h-8 text-amber-600" />;
      case "poor": return <AlertTriangle className="w-8 h-8 text-red-600" />;
    }
  };

  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`rounded-2xl border-2 p-6 ${getColor()}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {getIcon()}
          <div>
            <h3 className="font-bold text-lg text-slate-50">Health Score</h3>
            <p className="text-sm opacity-80 capitalize text-slate-200">{category} Range</p>
          </div>
        </div>
        <div className="relative w-28 h-28">
          <svg className="transform -rotate-90 w-28 h-28">
            <circle
              cx="56"
              cy="56"
              r="54"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              className="opacity-20"
            />
            <circle
              cx="56"
              cy="56"
              r="54"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-1000 ease-out"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl font-bold text-slate-50">{score}</span>
          </div>
        </div>
      </div>
      
      {insights.length > 0 && (
        <div className="mt-4 pt-4 border-t border-current/20">
          <p className="text-xs font-semibold mb-2 opacity-70 text-slate-200">KEY INSIGHTS</p>
          <ul className="space-y-1.5">
            {insights.map((insight, idx) => (
              <li key={idx} className="text-sm flex items-start gap-2 text-slate-100">
                <span className="mt-1 w-1 h-1 rounded-full bg-current shrink-0" />
                <span>{insight}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </motion.div>
  );
}
