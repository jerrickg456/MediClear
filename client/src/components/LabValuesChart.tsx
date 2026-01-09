import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from "recharts";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { WhyItMatters } from "./WhyItMatters";

export interface LabValue {
  name: string;
  value: number;
  unit: string;
  normalRange: { min: number | null; max: number | null };
  status: "normal" | "high" | "low";
  whyItMatters?: string;
}

interface LabValuesChartProps {
  values: LabValue[];
}

export function LabValuesChart({ values }: LabValuesChartProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "high": return "#ef4444";
      case "low": return "#f59e0b";
      case "normal": return "#10b981";
      default: return "#6b7280";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "high": return <TrendingUp className="w-4 h-4 text-red-500" />;
      case "low": return <TrendingDown className="w-4 h-4 text-amber-500" />;
      case "normal": return <Minus className="w-4 h-4 text-green-500" />;
    }
  };

  if (values.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-900/80 rounded-2xl p-6 shadow-lg shadow-slate-950/60 border border-slate-800"
    >
      <h3 className="text-xl font-bold text-slate-50 mb-6">Lab Values Analysis</h3>
      
      <div className="space-y-6">
        {/* Chart */}
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={values} margin={{ top: 10, right: 10, left: 10, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis 
                dataKey="name" 
                angle={-45}
                textAnchor="end"
                height={80}
                tick={{ fontSize: 12, fill: "#e5e7eb" }}
              />
              <YAxis tick={{ fontSize: 12, fill: "#e5e7eb" }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as LabValue;
                    const hasRange =
                      data.normalRange &&
                      typeof data.normalRange.min === "number" &&
                      typeof data.normalRange.max === "number";
                    return (
                      <div className="bg-slate-900 p-3 rounded-lg shadow-lg border border-slate-700">
                        <p className="font-semibold text-slate-50">{data.name}</p>
                        <p className="text-sm text-slate-200">
                          {data.value} {data.unit}
                        </p>
                        {hasRange && (
                          <p className="text-xs text-slate-400 mt-1">
                            Normal: {data.normalRange.min}-{data.normalRange.max} {data.unit}
                          </p>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {values.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getStatusColor(entry.status)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Values List */}
        <div className="grid gap-3">
          {values.map((lab, idx) => (
            <div
              key={idx}
              className={`flex items-center justify-between p-4 rounded-xl border-2 ${
                lab.status === "normal"
                  ? "bg-emerald-950/40 border-emerald-500/40"
                  : lab.status === "high"
                  ? "bg-rose-950/40 border-rose-500/40"
                  : "bg-amber-950/40 border-amber-500/40"
              }`}
            >
              <div className="flex items-center gap-3 flex-1">
                {getStatusIcon(lab.status)}
                <div className="flex-1">
                  <p className="font-semibold text-slate-50">{lab.name}</p>
                  {typeof lab.normalRange.min === "number" &&
                   typeof lab.normalRange.max === "number" && (
                    <p className="text-xs text-slate-300">
                      Normal: {lab.normalRange.min}-{lab.normalRange.max} {lab.unit}
                    </p>
                  )}
                  {lab.whyItMatters && (
                    <div className="mt-2">
                      <WhyItMatters explanation={lab.whyItMatters} compact />
                    </div>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-slate-50">
                  {lab.value}
                </p>
                <p className="text-sm text-slate-600">{lab.unit}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
