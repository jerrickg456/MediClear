import { useState } from "react";
import { useLocation } from "wouter";
import { Upload, FileText, ChevronRight, AlertCircle, Loader2 } from "lucide-react";
import { ModeToggle } from "./ModeToggle";
import { useAnalyzeReport } from "@/hooks/use-reports";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export function ReportForm() {
  const [mode, setMode] = useState<"patient" | "clinician">("patient");
  const [reportText, setReportText] = useState("");
  const [language, setLanguage] = useState("en");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const { mutate, isPending } = useAnalyzeReport();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!reportText.trim()) {
      toast({
        title: "Report required",
        description: "Please paste your medical report text to continue.",
        variant: "destructive",
      });
      return;
    }

    mutate(
      { mode, report_text: reportText, language },
      {
        onSuccess: (data) => {
          // In a real app we might store this in a global store or pass via state
          // For this demo, we'll store in localStorage to persist across page navigation easily
          localStorage.setItem("lastAnalysis", JSON.stringify(data));
          setLocation("/results");
        },
        onError: (err) => {
          toast({
            title: "Analysis Failed",
            description: err.message,
            variant: "destructive",
          });
        }
      }
    );
  };

  const handleFileUpload = () => {
    toast({
      title: "File Upload",
      description: "This is a demo. Please copy/paste text for now.",
    });
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8">
      <div className="flex flex-col items-center space-y-4 text-center mb-8">
        <h2 className="text-3xl font-display font-bold text-slate-900">Upload Your Report</h2>
        <p className="text-slate-500 max-w-lg">
          Paste your lab results, doctor's notes, or discharge summary below. We'll help you understand what it means.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-6 md:p-8 space-y-6">
        
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <ModeToggle mode={mode} onChange={setMode} />
          
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          >
            <option value="en">English</option>
            <option value="es">Spanish (Español)</option>
            <option value="fr">French (Français)</option>
            <option value="de">German (Deutsch)</option>
          </select>
        </div>

        <div className="relative">
          <div className="absolute top-3 left-3 p-2 bg-slate-50 rounded-md">
            <FileText className="w-5 h-5 text-slate-400" />
          </div>
          <textarea
            value={reportText}
            onChange={(e) => setReportText(e.target.value)}
            placeholder="Paste your medical report text here..."
            className="w-full min-h-[300px] pl-14 pr-4 py-4 rounded-xl bg-slate-50 border-2 border-slate-100 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 focus:bg-white transition-all resize-y text-base leading-relaxed"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={handleFileUpload}
            className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-primary transition-colors px-4 py-2 rounded-lg hover:bg-slate-50"
          >
            <Upload className="w-4 h-4" />
            Upload PDF or Image
          </button>

          <button
            type="submit"
            disabled={isPending || !reportText.trim()}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 active:shadow-md disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transition-all duration-200 ease-out flex items-center justify-center gap-2"
          >
            {isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                Analyze Report
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>

        <div className="flex items-start gap-3 p-4 bg-amber-50 rounded-lg border border-amber-100/50">
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700 leading-relaxed">
            <strong>Disclaimer:</strong> This tool uses AI to explain medical terms but is not a substitute for professional medical advice. Always consult your doctor for diagnosis and treatment.
          </p>
        </div>
      </form>
    </div>
  );
}
