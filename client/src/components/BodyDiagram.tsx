import { motion } from "framer-motion";
import { AlertCircle, CheckCircle, Info } from "lucide-react";

export interface AffectedArea {
  area: "head" | "chest" | "abdomen" | "heart" | "lungs" | "liver" | "kidneys" | "blood" | "bones" | "nervous-system" | "immune-system" | "digestive-system" | "cardiovascular" | "respiratory" | "endocrine" | "urinary" | "musculoskeletal" | "general";
  status: "normal" | "concern" | "critical";
  finding: string;
}

interface BodyDiagramProps {
  affectedAreas: AffectedArea[];
}

export function BodyDiagram({ affectedAreas }: BodyDiagramProps) {
  const getAreaColor = (area: string, status: string) => {
    const hasArea = affectedAreas.find(a => a.area === area);
    if (!hasArea) return "#e2e8f0";
    
    switch (status) {
      case "critical": return "#ef4444";
      case "concern": return "#f59e0b";
      case "normal": return "#10b981";
      default: return "#e2e8f0";
    }
  };

  const getAreaStatus = (areaName: string) => {
    return affectedAreas.find(a => a.area === areaName);
  };

  if (affectedAreas.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-900/80 rounded-2xl p-6 shadow-lg shadow-slate-950/60 border border-slate-800"
    >
      <h3 className="text-xl font-bold text-slate-50 mb-6 flex items-center gap-2">
        <div className="bg-primary/20 p-2 rounded-lg">
          <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        Affected Body Systems
      </h3>
      
      <div className="grid md:grid-cols-2 gap-6">
        {/* Simplified Body Diagram */}
        <div className="bg-slate-950/60 rounded-xl p-6 flex items-center justify-center border border-slate-800">
          <svg viewBox="0 0 200 400" className="w-full max-w-[200px] h-auto drop-shadow-lg">
            {/* Head */}
            <circle 
              cx="100" 
              cy="40" 
              r="30" 
              fill={getAreaColor("head", getAreaStatus("head")?.status || "normal")}
              stroke="#334155" 
              strokeWidth="2"
              className="transition-all cursor-pointer hover:opacity-80"
            />
            
            {/* Chest/Torso */}
            <rect 
              x="60" 
              y="75" 
              width="80" 
              height="100" 
              rx="10"
              fill={getAreaColor("chest", getAreaStatus("chest")?.status || "normal")}
              stroke="#334155" 
              strokeWidth="2"
              className="transition-all cursor-pointer hover:opacity-80"
            />
            
            {/* Heart (inside chest) */}
            <circle 
              cx="90" 
              cy="110" 
              r="15" 
              fill={getAreaColor("heart", getAreaStatus("heart")?.status || "normal")}
              stroke="#334155" 
              strokeWidth="1.5"
              className="transition-all cursor-pointer hover:opacity-80"
            />
            
            {/* Lungs markers */}
            <ellipse 
              cx="75" 
              cy="120" 
              rx="12" 
              ry="20" 
              fill={getAreaColor("lungs", getAreaStatus("lungs")?.status || "normal")}
              opacity="0.7"
              stroke="#334155" 
              strokeWidth="1"
            />
            <ellipse 
              cx="125" 
              cy="120" 
              rx="12" 
              ry="20" 
              fill={getAreaColor("lungs", getAreaStatus("lungs")?.status || "normal")}
              opacity="0.7"
              stroke="#334155" 
              strokeWidth="1"
            />
            
            {/* Abdomen */}
            <rect 
              x="65" 
              y="180" 
              width="70" 
              height="80" 
              rx="10"
              fill={getAreaColor("abdomen", getAreaStatus("abdomen")?.status || "normal")}
              stroke="#334155" 
              strokeWidth="2"
              className="transition-all cursor-pointer hover:opacity-80"
            />
            
            {/* Liver marker */}
            <ellipse 
              cx="115" 
              cy="200" 
              rx="18" 
              ry="12" 
              fill={getAreaColor("liver", getAreaStatus("liver")?.status || "normal")}
              opacity="0.7"
              stroke="#334155" 
              strokeWidth="1"
            />
            
            {/* Kidneys markers */}
            <ellipse 
              cx="80" 
              cy="230" 
              rx="10" 
              ry="15" 
              fill={getAreaColor("kidneys", getAreaStatus("kidneys")?.status || "normal")}
              opacity="0.7"
              stroke="#334155" 
              strokeWidth="1"
            />
            <ellipse 
              cx="120" 
              cy="230" 
              rx="10" 
              ry="15" 
              fill={getAreaColor("kidneys", getAreaStatus("kidneys")?.status || "normal")}
              opacity="0.7"
              stroke="#334155" 
              strokeWidth="1"
            />
            
            {/* Arms */}
            <rect x="30" y="80" width="25" height="90" rx="12" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
            <rect x="145" y="80" width="25" height="90" rx="12" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
            
            {/* Legs */}
            <rect x="70" y="265" width="25" height="120" rx="12" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
            <rect x="105" y="265" width="25" height="120" rx="12" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
          </svg>
        </div>

        {/* Findings List */}
        <div className="space-y-3">
          <div className="flex items-center gap-3 mb-4 p-3 bg-slate-950/60 rounded-lg border border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
              <span className="font-medium">Normal</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <div className="w-3 h-3 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50" />
              <span className="font-medium">Concern</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <div className="w-3 h-3 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50" />
              <span className="font-medium">Critical</span>
            </div>
          </div>
          
          {affectedAreas.map((area, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ scale: 1.02, x: 4 }}
              className={`p-4 rounded-xl border-2 cursor-pointer ${
                area.status === "critical"
                  ? "bg-rose-950/40 border-rose-500/40 hover:border-rose-500/60"
                  : area.status === "concern"
                  ? "bg-amber-950/40 border-amber-500/40 hover:border-amber-500/60"
                  : "bg-emerald-950/40 border-emerald-500/40 hover:border-emerald-500/60"
              } transition-all duration-200`}
            >
              <div className="flex items-start gap-3">
                {area.status === "critical" ? (
                  <div className="bg-rose-500/20 p-1.5 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-rose-300 shrink-0" />
                  </div>
                ) : area.status === "concern" ? (
                  <div className="bg-amber-500/20 p-1.5 rounded-lg">
                    <Info className="w-5 h-5 text-amber-300 shrink-0" />
                  </div>
                ) : (
                  <div className="bg-emerald-500/20 p-1.5 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-emerald-300 shrink-0" />
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-semibold text-slate-50 capitalize mb-1">
                    {area.area.replace("-", " ")}
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed">{area.finding}</p>
                  {area.whyItMatters && (
                    <p className="text-xs text-slate-400 mt-2 italic">{area.whyItMatters}</p>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
