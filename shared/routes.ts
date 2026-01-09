import { z } from 'zod';
import { insertReportSchema, reports } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// Response schema based on our type definition
const analysisResponseSchema = z.object({
  mode: z.enum(["patient", "clinician"]),
  simpleExplanation: z.string().optional(),
  whatItMeans: z.string().optional(),
  questionsForDoctor: z.array(z.string()).optional(),
  redFlags: z.array(z.string()).optional(),
  summaryBullets: z.array(z.string()).optional(),
  criticalValues: z.array(z.string()).optional(),
  suggestedNextSteps: z.array(z.string()).optional(),
  citations: z.array(z.object({
    source: z.string(),
    link: z.string(),
    trustScore: z.enum(["clinical-guideline", "medical-literature", "textbook", "general"]).optional()
  })).optional(),
  healthScore: z.object({
    score: z.number(),
    category: z.enum(["excellent", "good", "fair", "poor"]),
    insights: z.array(z.string()),
    riskLevel: z.enum(["low", "moderate", "high"]).optional()
  }).optional(),
  labValues: z.array(z.object({
    name: z.string(),
    value: z.number(),
    unit: z.string(),
    normalRange: z.object({
      min: z.number().nullable(),
      max: z.number().nullable(),
    }),
    status: z.enum(["normal", "high", "low"]),
    whyItMatters: z.string().optional()
  })).optional(),
  affectedAreas: z.array(z.object({
    area: z.enum(["head", "chest", "abdomen", "heart", "lungs", "liver", "kidneys", "blood", "bones", "nervous-system", "immune-system", "digestive-system", "cardiovascular", "respiratory", "endocrine", "urinary", "musculoskeletal", "mental-health", "general"]),
    status: z.enum(["normal", "concern", "critical"]),
    finding: z.string(),
    whyItMatters: z.string().optional()
  })).optional(),
  complexityScore: z.number().optional(),
  uncertainties: z.array(z.string()).optional(),
  reasoning: z.string().optional()
});

// ============================================
// API CONTRACT
// ============================================
export const api = {
  reports: {
    analyze: {
      method: 'POST' as const,
      path: '/api/analyze',
      input: z.object({
        mode: z.enum(["patient", "clinician"]),
        report_text: z.string().min(1, "Report text is required"),
        language: z.string().default("en")
      }),
      responses: {
        200: analysisResponseSchema,
        400: errorSchemas.validation,
        500: errorSchemas.internal
      },
    },
    // Optional: Get history
    list: {
      method: 'GET' as const,
      path: '/api/reports',
      responses: {
        200: z.array(z.custom<typeof reports.$inferSelect>()),
      },
    },
    // Chat endpoint for asking questions about the report
    chat: {
      method: 'POST' as const,
      path: '/api/chat',
      input: z.object({
        mode: z.enum(["patient", "clinician"]),
        reportContext: z.string(),
        question: z.string().min(1, "Question is required"),
        conversationHistory: z.array(z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string()
        })).optional()
      }),
      responses: {
        200: z.object({
          answer: z.string()
        }),
        400: errorSchemas.validation,
        500: errorSchemas.internal
      },
    }
  },
};

// ============================================
// HELPER
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

// ============================================
// TYPES
// ============================================
export type AnalyzeRequest = z.infer<typeof api.reports.analyze.input>;
export type AnalyzeResponse = z.infer<typeof api.reports.analyze.responses[200]>;
