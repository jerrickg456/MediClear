import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Header } from "@/components/Header";
import { ArrowLeft } from "lucide-react";
import type { AnalysisResponse } from "@shared/schema";
import { PatientView } from "@/components/PatientView";
import { ClinicianView } from "@/components/ClinicianView";

export default function Results() {
  const [data, setData] = useState<AnalysisResponse | null>(null);
  const [reportText, setReportText] = useState<string>("");
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Retrieve data from local storage (passed from form submission)
    const stored = localStorage.getItem("lastAnalysis");
    const storedReport = localStorage.getItem("lastReportText");
    if (!stored) {
      setLocation("/analyze");
      return;
    }
    setData(JSON.parse(stored));
    setReportText(storedReport || "");
  }, [setLocation]);

  if (!data) return null;

  return (
    <div className="min-h-screen bg-slate-950 pb-20 text-foreground">
      <Header />

      <main className="container mx-auto px-4 sm:px-6 py-8">
        <Link href="/analyze" className="inline-flex items-center text-sm font-medium text-slate-300 hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Analyze another report
        </Link>

        {/* Mode Indicator & Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
              data.mode === 'patient' 
                ? 'bg-primary/10 text-primary border border-primary/20' 
                : 'bg-secondary/10 text-secondary border border-secondary/20'
            }`}>
              {data.mode === 'patient' ? 'Patient View' : 'Clinician View'}
            </span>
            <span className="text-sm text-slate-500">Analysis generated on {new Date().toLocaleDateString()}</span>
          </div>
        </div>

        {/* Separate Interfaces */}
        {data.mode === "patient" ? (
          <PatientView data={data} reportText={reportText} />
        ) : (
          <ClinicianView data={data} reportText={reportText} />
        )}

      </main>
    </div>
  );
}
