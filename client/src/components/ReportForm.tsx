import { useState } from "react";
import { useLocation } from "wouter";
import { Upload, FileText, ChevronRight, AlertCircle, Loader2, Camera } from "lucide-react";
import { ModeToggle } from "./ModeToggle";
import { useAnalyzeReport } from "@/hooks/use-reports";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export function ReportForm() {
  const [mode, setMode] = useState<"patient" | "clinician">("patient");
  const [reportText, setReportText] = useState("");
  const [language, setLanguage] = useState("en");
  const [isUploading, setIsUploading] = useState(false);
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
          // Store both the analysis and the report text for chat context
          localStorage.setItem("lastAnalysis", JSON.stringify(data));
          localStorage.setItem("lastReportText", reportText);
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

  const handleFileUpload = (useCamera = false) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = useCamera ? "image/*" : ".pdf,image/*";
    if (useCamera) {
      input.capture = "environment"; // Use back camera on mobile
    }
    
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const formData = new FormData();
      formData.append("file", file);

      setIsUploading(true);

      try {
        const fileType = file.type.includes("image") ? "image" : "PDF";
        
        toast({
          title: "Processing...",
          description: `Extracting text from ${fileType}... This may take a moment.`,
        });

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          throw new Error("Upload failed");
        }

        const data = await response.json();
        setReportText(data.text);

        toast({
          title: "Success",
          description: `Text extracted from ${fileType}!`,
        });
      } catch (err) {
        toast({
          title: "Upload Failed",
          description: err instanceof Error ? err.message : "Failed to upload file",
          variant: "destructive",
        });
      } finally {
        setIsUploading(false);
      }
    };
    input.click();
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8">
      <div className="flex flex-col items-center space-y-4 text-center mb-8">
        <h2 className="text-3xl font-display font-bold text-slate-50">Upload Your Report</h2>
        <p className="text-slate-400 max-w-lg">
          Paste your lab results, doctor's notes, or discharge summary below. We'll help you understand what it means.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-slate-900/80 rounded-2xl shadow-xl shadow-slate-950/70 border border-slate-800 p-6 md:p-8 space-y-6">
        
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <ModeToggle mode={mode} onChange={setMode} />
          
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-sm font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
          >
            <option value="en">English</option>
            <option value="es">Spanish (Español)</option>
            <option value="fr">French (Français)</option>
            <option value="de">German (Deutsch)</option>
          </select>
        </div>

        <div className="relative">
          <div className="absolute top-3 left-3 p-2 bg-slate-900 rounded-md">
            <FileText className="w-5 h-5 text-slate-500" />
          </div>
          <textarea
            value={reportText}
            onChange={(e) => setReportText(e.target.value)}
            placeholder="Paste your medical report text here..."
            className="w-full min-h-[300px] pl-14 pr-4 py-4 rounded-xl bg-slate-900 border-2 border-slate-800 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-primary/60 focus:ring-4 focus:ring-primary/15 focus:bg-slate-950 transition-all resize-y text-base leading-relaxed"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleFileUpload(false)}
              disabled={isUploading}
              className="flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-primary transition-colors px-4 py-2 rounded-lg hover:bg-slate-900 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload File
                </>
              )}
            </button>
            
            <button
              type="button"
              onClick={() => handleFileUpload(true)}
              disabled={isUploading}
              className="flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-primary transition-colors px-4 py-2 rounded-lg hover:bg-slate-900 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Camera className="w-4 h-4" />
              Take Photo
            </button>
          </div>

          <button
            type="submit"
            disabled={isPending || !reportText.trim() || isUploading}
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

        <div className="flex items-start gap-3 p-4 bg-amber-900/30 rounded-lg border border-amber-500/50">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-100 leading-relaxed">
            <strong>Disclaimer:</strong> This tool uses AI to explain medical terms but is not a substitute for professional medical advice. Always consult your doctor for diagnosis and treatment.
          </p>
        </div>
      </form>
    </div>
  );
}
