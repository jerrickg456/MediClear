import { AlertTriangle, AlertCircle, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

interface RiskMeterProps {
  riskLevel: "low" | "moderate" | "high";
  score: number;
}

export function RiskMeter({ riskLevel, score }: RiskMeterProps) {
  const config = {
    low: {
      icon: CheckCircle,
      color: "text-emerald-300",
      bg: "bg-emerald-950/40",
      border: "border-emerald-500/40",
      label: "Low Risk",
      emoji: "🟢"
    },
    moderate: {
      icon: AlertCircle,
      color: "text-amber-300",
      bg: "bg-amber-950/40",
      border: "border-amber-500/40",
      label: "Moderate Risk",
      emoji: "🟡"
    },
    high: {
      icon: AlertTriangle,
      color: "text-rose-300",
      bg: "bg-rose-950/40",
      border: "border-rose-500/40",
      label: "High Risk",
      emoji: "🔴"
    }
  };

  const { icon: Icon, color, bg, border, label, emoji } = config[riskLevel];

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`${bg} ${border} border-2 rounded-xl p-4 flex items-center gap-3 backdrop-blur-sm`}
    >
      <Icon className={`w-6 h-6 ${color}`} />
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{emoji}</span>
          <span className={`font-semibold ${color}`}>{label}</span>
        </div>
        <p className="text-sm text-slate-300 mt-1">
          Health Score: {score}/100
        </p>
      </div>
    </motion.div>
  );
}
