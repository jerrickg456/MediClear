import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import multer from "multer";
import fs from "fs/promises";
import Groq from "groq-sdk";
import { PDFExtract } from "pdf.js-extract";
import { createWorker } from "tesseract.js";
import sharp from "sharp";

const pdfExtract = new PDFExtract();

// Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Helper function to extract PDF text
async function extractPdfText(filePath: string): Promise<string> {
  try {
    const data = await pdfExtract.extract(filePath, {});
    const text = data.pages
      .map(page => page.content.map(item => item.str).join(' '))
      .join('\n');
    return text;
  } catch (error) {
    console.error("PDF parse error:", error);
    throw error;
  }
}

// Helper function to extract text from images using OCR
async function extractImageText(filePath: string): Promise<string> {
  try {
    console.log("Starting OCR for image:", filePath);
    
    // Enhance image before OCR for better accuracy
    const enhancedImagePath = filePath + "_enhanced.png";
    await sharp(filePath)
      .grayscale()
      .normalize()
      .sharpen()
      .resize({ width: 2000, fit: "inside", withoutEnlargement: true })
      .toFile(enhancedImagePath);

    console.log("Image enhanced, starting text recognition...");

    // Create tesseract worker
    const worker = await createWorker("eng");
    
    // Extract text from enhanced image
    const { data: { text } } = await worker.recognize(enhancedImagePath);
    
    // Clean up
    await worker.terminate();
    await fs.unlink(enhancedImagePath).catch(console.error);

    console.log("OCR complete, extracted", text.length, "characters");
    
    return text;
  } catch (error) {
    console.error("OCR error:", error);
    throw error;
  }
}

// Configure multer for file uploads
const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only PDF and images are allowed."));
    }
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // File upload endpoint to extract text from PDF/images
  app.post("/api/upload", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      let extractedText = "";

      // Extract text from PDF
      if (req.file.mimetype === "application/pdf") {
        try {
          extractedText = await extractPdfText(req.file.path);
          if (!extractedText || extractedText.trim().length === 0) {
            extractedText = "[PDF uploaded but appears to be empty or image-based. Please try copy-pasting the text manually.]";
          }
        } catch (pdfErr) {
          console.error("PDF parsing error:", pdfErr);
          extractedText = "[Unable to extract text from PDF. Please try copy-pasting the text manually.]";
        }
      } else if (["image/jpeg", "image/png", "image/jpg"].includes(req.file.mimetype)) {
        // Extract text from images using OCR
        try {
          extractedText = await extractImageText(req.file.path);
          if (!extractedText || extractedText.trim().length === 0) {
            extractedText = "[Image uploaded but no text could be extracted. Please ensure the image is clear and try again, or paste text manually.]";
          }
        } catch (ocrErr) {
          console.error("OCR error:", ocrErr);
          extractedText = "[Unable to extract text from image. Please ensure the image is clear and contains readable text, or paste text manually.]";
        }
      } else {
        extractedText = "[Unsupported file type.]";
      }

      // Clean up uploaded file
      await fs.unlink(req.file.path).catch(console.error);

      res.json({ text: extractedText });
    } catch (err) {
      console.error("File upload error:", err);
      res.status(500).json({ message: "Failed to process file" });
    }
  });
  
  // Analyze endpoint - uses Groq AI for analysis
  app.post(api.reports.analyze.path, async (req, res) => {
    try {
      const input = api.reports.analyze.input.parse(req.body);
      
      // Store the report for history (optional, but good for record)
      storage.createReport({
        mode: input.mode,
        reportText: input.report_text,
        language: input.language
      }).catch(console.error);

      // Create appropriate prompt based on mode
      let systemPrompt = "";
      let userPrompt = "";

      if (input.mode === "patient") {
        systemPrompt = `You are a helpful medical assistant that explains medical reports to patients in simple, easy-to-understand language. You must respond ONLY with valid JSON in this exact format:
{
  "mode": "patient",
  "complexityScore": 5,
  "simpleExplanation": "Clear explanation of what the report shows",
  "whatItMeans": "What this means for the patient's health",
  "reasoning": "Brief explanation of how you analyzed this report",
  "questionsForDoctor": ["Question 1", "Question 2", "Question 3"],
  "redFlags": ["Warning 1 if any critical findings"],
  "uncertainties": ["Any areas where the report lacks information or is unclear"],
  "citations": [{"source": "Source name", "link": "https://example.com", "trustScore": "clinical-guideline"}],
  "healthScore": {
    "score": 75,
    "category": "good",
    "riskLevel": "low",
    "insights": ["Key insight 1", "Key insight 2"]
  },
  "labValues": [
    {
      "name": "Hemoglobin",
      "value": 13.5,
      "unit": "g/dL",
      "normalRange": {"min": 12, "max": 16},
      "status": "normal",
      "whyItMatters": "Hemoglobin carries oxygen in your blood. Doctors check this to ensure your body gets enough oxygen."
    }
  ],
  "affectedAreas": [
    {
      "area": "blood",
      "status": "normal",
      "finding": "Blood counts are within normal range",
      "whyItMatters": "Blood health is important because it affects energy levels and overall body function."
    }
  ]
}

ADAPTIVE REASONING DEPTH:
1. Analyze report complexity (1-10 scale):
   - Simple (1-3): Basic lab results, few values → Brief explanation
   - Moderate (4-7): Multiple tests, some abnormalities → Standard explanation
   - Complex (8-10): Comprehensive panel, multiple abnormalities → Deep multi-section explanation

2. Adjust your response based on complexity:
   - Simple: 2-3 sentence explanation, basic insights
   - Moderate: Standard explanation with context
   - Complex: Detailed explanation with multiple perspectives, extended insights

3. Set "complexityScore" field (1-10) based on:
   - Number of test results (more = higher)
   - Number of abnormal findings (more = higher)
   - Technical terminology density
   - Multiple organ systems involved

UNCERTAINTY AWARENESS (CRITICAL):
- If the report lacks specific information, explicitly state it in "uncertainties" array
- Examples: "This report does not include kidney function tests, which would provide more complete information"
- NEVER make up information not present in the report
- Use phrases like: "Based on the information provided..." or "This report shows... but additional tests may be needed"
- Empty uncertainties array if report is comprehensive

Allowed body systems for 'area' field: head, chest, abdomen, heart, lungs, liver, kidneys, blood, bones, nervous-system, immune-system, digestive-system, cardiovascular, respiratory, endocrine, urinary, musculoskeletal, mental-health, general
IMPORTANT: Use hyphens (e.g., 'immune-system', 'mental-health') not spaces (e.g., 'immune system', 'mental health')

CRITICAL for healthScore category field:
- MUST use exactly: "excellent", "good", "fair", or "poor" (no other values)
- NEVER use "undetermined", "unknown", "unclear", or any other value
- Use "excellent" for score 85-100
- Use "good" for score 70-84
- Use "fair" for score 50-69
- Use "poor" for score 0-49

CRITICAL for healthScore riskLevel field:
- MUST use exactly: "low", "moderate", or "high"
- Based on critical findings and overall health score
- "high" = score <50 OR critical findings present
- "moderate" = score 50-69 OR concerning findings
- "low" = score 70+ AND no critical findings

CRITICAL for labValues status field:
- MUST use exactly: "normal", "high", or "low" (no other values)
- NEVER use "undetermined", "elevated", "increased", "decreased", "reduced", or "abnormal"
- Use "high" for above normal range
- Use "low" for below normal range
- Use "normal" for within range

CRITICAL for affectedAreas status field:
- MUST use exactly: "normal", "concern", or "critical" (no other values)
- NEVER use "undetermined", "abnormal", "severe", "borderline", or any other value
- Use "critical" for serious/life-threatening findings
- Use "concern" for mild/moderate findings
- Use "normal" for no issues

CRITICAL for citation trustScore field:
- MUST use exactly: "clinical-guideline", "medical-literature", "textbook", or "general"
- "clinical-guideline" for official medical guidelines (WHO, CDC, medical societies)
- "medical-literature" for peer-reviewed research
- "textbook" for standard medical reference information
- "general" for basic health information

WHY IT MATTERS explanations:
- For each lab value and affected area, briefly explain why doctors check this
- Use simple language: "Doctors check this because..."
- Focus on what it helps detect or monitor (NON-diagnostic)
- Keep it 1-2 sentences maximum
}

Rules:
- Use simple language a non-medical person can understand
- Avoid medical jargon or explain it clearly
- Be empathetic and reassuring when appropriate
- Provide 3-5 relevant questions to ask their doctor
- Include redFlags only for truly critical or concerning findings (can be empty array)
- Provide 1-2 reliable medical sources for citations
- Calculate healthScore (0-100) based on overall findings
- Extract all lab values with their normal ranges and status (normal/high/low)
- Identify affected body areas/systems with status (normal/concern/critical)
- Add brief "reasoning" to show your analytical process`;
        
        userPrompt = `Please analyze this medical report and explain it to a patient in simple terms:

${input.report_text}

Language: ${input.language}

Remember: 
1. First assess the complexity of this report (1-10)
2. Adjust your explanation depth accordingly
3. Explicitly state any uncertainties or missing information
4. Respond ONLY with the JSON format specified, no additional text.`;
      } else {
        systemPrompt = `You are a clinical decision support assistant for healthcare professionals. You must respond ONLY with valid JSON in this exact format:
{
  "mode": "clinician",
  "complexityScore": 6,
  "summaryBullets": ["Key finding 1", "Key finding 2", "Key finding 3"],
  "criticalValues": ["Critical lab value or finding if any"],
  "suggestedNextSteps": ["Clinical action 1", "Clinical action 2"],
  "reasoning": "Brief clinical reasoning process",
  "uncertainties": ["Information gaps or areas requiring additional testing"],
  "citations": [{"source": "Clinical guideline", "link": "https://example.com", "trustScore": "clinical-guideline"}],
  "healthScore": {
    "score": 75,
    "category": "good",
    "riskLevel": "low",
    "insights": ["Clinical insight 1", "Clinical insight 2"]
  },
  "labValues": [
    {
      "name": "Hemoglobin",
      "value": 13.5,
      "unit": "g/dL",
      "normalRange": {"min": 12, "max": 16},
      "status": "normal",
      "whyItMatters": "Indicator of oxygen-carrying capacity and potential anemia or polycythemia."
    }
  ],
  "affectedAreas": [
    {
      "area": "blood",
      "status": "normal",
      "finding": "Hematological parameters within normal limits",
      "whyItMatters": "Blood cell counts are essential for assessing hematopoietic function and detecting disorders."
    }
  ]
}

ADAPTIVE REASONING DEPTH:
1. Analyze report complexity (1-10 scale):
   - Simple (1-3): Basic screening labs → Concise clinical summary
   - Moderate (4-7): Standard workup with some findings → Standard clinical analysis
   - Complex (8-10): Comprehensive panel, multiple abnormalities, specialist-level → In-depth differential diagnosis

2. Adjust your clinical reasoning based on complexity:
   - Simple: Brief summary, routine follow-up
   - Moderate: Standard interpretation with clinical correlation
   - Complex: Detailed analysis, differential diagnosis, multiple management pathways

3. Set "complexityScore" field (1-10) based on clinical assessment

UNCERTAINTY AWARENESS (CRITICAL):
- Explicitly identify information gaps in "uncertainties" array
- Examples: "Renal function not assessed - recommend BMP for complete metabolic evaluation"
- Note missing baseline values for comparison
- Identify areas where additional testing may be clinically indicated
- NEVER assume information not present in the report
- Empty uncertainties array if comprehensive workup provided

Allowed body systems for 'area' field: head, chest, abdomen, heart, lungs, liver, kidneys, blood, bones, nervous-system, immune-system, digestive-system, cardiovascular, respiratory, endocrine, urinary, musculoskeletal, mental-health, general
IMPORTANT: Use hyphens (e.g., 'immune-system', 'mental-health') not spaces (e.g., 'immune system', 'mental health')

CRITICAL for healthScore category field:
- MUST use exactly: "excellent", "good", "fair", or "poor" (no other values)
- NEVER use "undetermined", "unknown", "unclear", or any other value
- Use "excellent" for score 85-100
- Use "good" for score 70-84
- Use "fair" for score 50-69
- Use "poor" for score 0-49

CRITICAL for healthScore riskLevel field:
- MUST use exactly: "low", "moderate", or "high"
- Based on clinical severity and acuity
- "high" = life-threatening findings or critical values
- "moderate" = concerning findings requiring intervention
- "low" = stable findings, routine monitoring

CRITICAL for labValues status field:
- MUST use exactly: "normal", "high", or "low" (no other values)
- NEVER use "undetermined", "elevated", "increased", "decreased", "reduced", "abnormal"
- Use "high" for above normal range
- Use "low" for below normal range
- Use "normal" for within range

CRITICAL for affectedAreas status field:
- MUST use exactly: "normal", "concern", or "critical" (no other values)
- NEVER use "undetermined", "abnormal", "severe", "borderline", "pathologic", "suboptimal"
- Use "critical" for serious/urgent findings
- Use "concern" for mild/moderate findings
- Use "normal" for no issues

CRITICAL for citation trustScore field:
- MUST use exactly: "clinical-guideline", "medical-literature", "textbook", or "general"
- "clinical-guideline" for evidence-based clinical practice guidelines
- "medical-literature" for peer-reviewed studies
- "textbook" for standard clinical references
- "general" for general medical knowledge

WHY IT MATTERS explanations:
- For each lab value and affected area, provide clinical significance
- Focus on what the finding indicates pathophysiologically
- Include diagnostic utility and clinical decision-making relevance
- Keep clinical and concise (1-2 sentences)

Rules:
- Use medical terminology appropriate for clinicians
- Highlight 4-6 key clinical findings in summaryBullets
- List critical values only if genuinely concerning (can be empty array)
- Suggest 2-4 evidence-based next steps
- Cite relevant clinical guidelines or research
- Calculate healthScore (0-100) based on clinical assessment
- Extract all lab values with precise measurements and reference ranges
- Identify affected organ systems with clinical status
- Provide transparent "reasoning" for clinical decision support`;
        
        userPrompt = `Provide a clinical analysis of this medical report:

${input.report_text}

Remember:
1. First assess the clinical complexity (1-10)
2. Adjust your analysis depth accordingly
3. Explicitly identify any information gaps or missing tests
4. Respond ONLY with the JSON format specified, no additional text.`;
      }

      // Call Groq API
      const completion = await groq.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.3,
        max_tokens: 2000,
        response_format: { type: "json_object" }
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error("No response from AI");
      }

      const analysis = JSON.parse(response);
      res.json(analysis);

    } catch (err) {
      console.error("Analysis error:", err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Failed to analyze report. Please try again." });
    }
  });

  // Chat endpoint for RAG-based Q&A
  app.post(api.reports.chat.path, async (req, res) => {
    try {
      const input = api.reports.chat.input.parse(req.body);
      
      // Build conversation history for context
      const messages = [];
      
      // System prompt with report context
      if (input.mode === "patient") {
        messages.push({
          role: "system" as const,
          content: `You are a helpful medical assistant explaining reports to patients in simple language. 

Here is the medical report context:
${input.reportContext}

Your role:
- Answer questions about this specific report
- Use simple, clear language
- Be empathetic and supportive
- Reference specific findings from the report when relevant
- Clarify medical terms
- Remind patients to consult their doctor for medical decisions`
        });
      } else {
        messages.push({
          role: "system" as const,
          content: `You are a clinical decision support assistant for healthcare professionals.

Here is the medical report context:
${input.reportContext}

Your role:
- Answer clinical questions about this specific report
- Use appropriate medical terminology
- Reference specific findings and values from the report
- Provide evidence-based insights
- Suggest relevant clinical considerations`
        });
      }
      
      // Add conversation history
      if (input.conversationHistory) {
        messages.push(...input.conversationHistory.map(msg => ({
          role: msg.role as "user" | "assistant",
          content: msg.content
        })));
      }
      
      // Add current question
      messages.push({
        role: "user" as const,
        content: input.question
      });

      // Call Groq API
      const completion = await groq.chat.completions.create({
        messages,
        model: "llama-3.3-70b-versatile",
        temperature: 0.5,
        max_tokens: 1000
      });

      const answer = completion.choices[0]?.message?.content;
      if (!answer) {
        throw new Error("No response from AI");
      }

      res.json({ answer });

    } catch (err) {
      console.error("Chat error:", err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Failed to process question. Please try again." });
    }
  });

  app.get(api.reports.list.path, async (req, res) => {
    const reports = await storage.getReports();
    res.json(reports);
  });

  return httpServer;
}
