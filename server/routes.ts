import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Analyze endpoint - simulates the webhook/AI analysis
  app.post(api.reports.analyze.path, async (req, res) => {
    try {
      const input = api.reports.analyze.input.parse(req.body);
      
      // Store the report for history (optional, but good for record)
      // We don't wait for this to keep it fast
      storage.createReport({
        mode: input.mode,
        reportText: input.report_text,
        language: input.language
      }).catch(console.error);

      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // MOCK RESPONSE - In production this would call the n8n webhook
      // We return different mock data based on mode to demonstrate the UI
      if (input.mode === "patient") {
        res.json({
          mode: "patient",
          simpleExplanation: "The X-ray shows that your lungs are clear. There is no sign of pneumonia or other infections. Your heart size is normal.",
          whatItMeans: "This is a normal result. It means the chest pain you are feeling is likely not coming from your lungs or heart structure.",
          questionsForDoctor: [
            "What else could be causing my chest pain?",
            "Do I need any follow-up tests?",
            "When can I return to normal activities?"
          ],
          redFlags: [], // Empty for normal result, add strings to test warning UI
          citations: [
            { source: "RadiologyInfo.org", link: "https://www.radiologyinfo.org/en/info/chestrad" }
          ]
        });
      } else {
        // Clinician mode
        res.json({
          mode: "clinician",
          summaryBullets: [
            "Bilateral clear lung fields",
            "Normal cardiac silhouette",
            "No pleural effusion or pneumothorax",
            "Osseous structures intact"
          ],
          criticalValues: [], // e.g. "Createinine > 2.0"
          suggestedNextSteps: [
            "Review patient history for non-pulmonary causes of chest pain",
            "Consider ECG if not already performed"
          ],
          citations: [
            { source: "ACR Appropriateness Criteria", link: "https://www.acr.org/" }
          ]
        });
      }

    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Failed to analyze report" });
    }
  });

  app.get(api.reports.list.path, async (req, res) => {
    const reports = await storage.getReports();
    res.json(reports);
  });

  return httpServer;
}
