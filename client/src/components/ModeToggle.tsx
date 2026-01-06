import { User, Stethoscope } from "lucide-react";
import { motion } from "framer-motion";

interface ModeToggleProps {
  mode: "patient" | "clinician";
  onChange: (mode: "patient" | "clinician") => void;
}

export function ModeToggle({ mode, onChange }: ModeToggleProps) {
  return (
    <div className="bg-slate-100 p-1 rounded-xl inline-flex relative w-full sm:w-auto">
      <div className="absolute inset-0 flex p-1">
        <motion.div
          layout
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className={`w-1/2 h-full bg-white rounded-lg shadow-sm border border-slate-200/50 ${
            mode === "patient" ? "translate-x-0" : "translate-x-full"
          }`}
        />
      </div>

      <button
        type="button"
        onClick={() => onChange("patient")}
        className={`relative z-10 flex-1 flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 ${
          mode === "patient" ? "text-primary" : "text-slate-500 hover:text-slate-700"
        }`}
      >
        <User className="w-4 h-4" />
        Patient View
      </button>

      <button
        type="button"
        onClick={() => onChange("clinician")}
        className={`relative z-10 flex-1 flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 ${
          mode === "clinician" ? "text-secondary" : "text-slate-500 hover:text-slate-700"
        }`}
      >
        <Stethoscope className="w-4 h-4" />
        Clinician View
      </button>
    </div>
  );
}
