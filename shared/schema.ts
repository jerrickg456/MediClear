import { pgTable, text, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
// We'll store report history for reference, even if the main logic is via webhook
export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  mode: text("mode").notNull(), // 'patient' | 'clinician'
  reportText: text("report_text").notNull(),
  language: text("language").default("en").notNull(),
  // Store the analysis result if needed
  analysisResult: jsonb("analysis_result"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === SCHEMAS ===
export const insertReportSchema = createInsertSchema(reports).omit({ 
  id: true, 
  createdAt: true,
  analysisResult: true 
});

// === EXPLICIT TYPES ===
export type Report = typeof reports.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;

// Request payload for the analysis
export type AnalyzeReportRequest = {
  mode: "patient" | "clinician";
  report_text: string;
  language: string;
};

// Expected response structure from the webhook/analysis
// We define this so the frontend knows what to render
export type AnalysisResponse = {
  // Common fields
  mode: "patient" | "clinician";
  
  // Patient Mode Fields
  simpleExplanation?: string;
  whatItMeans?: string;
  questionsForDoctor?: string[];
  redFlags?: string[]; // Warnings
  
  // Clinician Mode Fields
  summaryBullets?: string[];
  criticalValues?: string[];
  suggestedNextSteps?: string[];
  
  // Citations (Common)
  citations?: {
    source: string;
    link: string;
  }[];
};
