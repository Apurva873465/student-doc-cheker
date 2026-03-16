import OpenAI from "openai";
import fs from "fs";
import path from "path";

const openrouter = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENROUTER_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENROUTER_API_KEY,
});

const TEXT_MODEL = "meta-llama/llama-3.3-70b-instruct";
const VISION_MODEL = "meta-llama/llama-3.2-11b-vision-instruct";

export type VerificationResult = {
  status: "verified" | "suspicious" | "pending";
  notes: string;
  confidence: number;
  details: {
    documentTypeMatch: boolean;
    keyFieldsFound: string[];
    concerns: string[];
  };
};

const DOCUMENT_EXPECTATIONS: Record<string, string> = {
  passport:
    "A passport is a government-issued travel document. It should contain: the holder's full name, date of birth, nationality, passport number, issue date, expiry date, country of issue, and a photo page with MRZ (machine-readable zone) lines at the bottom.",
  transcript:
    "An academic transcript is issued by a university or educational institution. It should contain: student name, student ID, institution name, list of courses/subjects with grades or marks, GPA or final score, dates of study, and official signatures or stamps.",
  english_test:
    "An English language proficiency test certificate (IELTS, TOEFL, PTE, Cambridge, etc.) should contain: candidate name, test date, test scores for each section (listening, reading, writing, speaking), overall band score or total score, and the issuing organization's logo and certificate number.",
  sop: "A Statement of Purpose (SOP) or Personal Statement is a written essay by the student. It should contain: personal background, academic achievements, research interests or career goals, reasons for choosing the program and institution, and future plans. It is typically 500-1500 words.",
  resume:
    "A resume or CV is a professional document. It should contain: candidate's name and contact information, educational background, work experience or internships, skills, achievements or awards, and possibly publications or projects.",
  recommendation_letter:
    "A recommendation or reference letter is written by a professor, employer, or other professional. It should contain: the recommender's name and title, their relationship to the applicant, the date, the applicant's name, specific endorsements of the applicant's abilities, and a signature.",
};

async function extractPdfText(filePath: string): Promise<string> {
  try {
    const pdfParse = (await import("pdf-parse")).default;
    const buffer = fs.readFileSync(filePath);
    const data = await pdfParse(buffer);
    return data.text.slice(0, 8000);
  } catch {
    return "";
  }
}

async function verifyImageDocument(
  filePath: string,
  documentType: string,
  fileName: string
): Promise<VerificationResult> {
  const expectation = DOCUMENT_EXPECTATIONS[documentType] || "a student application document";
  const imageBuffer = fs.readFileSync(filePath);
  const base64Image = imageBuffer.toString("base64");
  const ext = path.extname(fileName).toLowerCase();
  const mimeType = ext === ".png" ? "image/png" : "image/jpeg";

  const prompt = `You are a document verification expert for international student applications. Analyze this uploaded image and determine if it is a valid ${documentType.replace(/_/g, " ")}.

Expected document characteristics:
${expectation}

Respond ONLY with a JSON object in this exact format (no markdown, no extra text):
{
  "isValidDocument": true or false,
  "documentTypeMatch": true or false,
  "confidence": 0-100 (how confident you are this is the correct document type),
  "keyFieldsFound": ["list", "of", "key", "fields", "you", "can", "identify"],
  "concerns": ["list", "of", "any", "concerns", "or", "missing", "elements"],
  "summary": "Brief 1-2 sentence summary of what you see and your verification decision"
}`;

  const response = await openrouter.chat.completions.create({
    model: VISION_MODEL,
    max_tokens: 8192,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: {
              url: `data:${mimeType};base64,${base64Image}`,
            },
          },
          {
            type: "text",
            text: prompt,
          },
        ],
      },
    ],
  });

  const content = response.choices[0]?.message?.content || "{}";
  return parseAiResponse(content, documentType);
}

async function verifyTextDocument(
  extractedText: string,
  documentType: string
): Promise<VerificationResult> {
  const expectation = DOCUMENT_EXPECTATIONS[documentType] || "a student application document";
  const truncatedText = extractedText.slice(0, 6000);

  const prompt = `You are a document verification expert for international student applications. Analyze the following extracted text from an uploaded document and determine if it is a valid ${documentType.replace(/_/g, " ")}.

Expected document characteristics:
${expectation}

Extracted document text:
---
${truncatedText}
---

Respond ONLY with a JSON object in this exact format (no markdown, no extra text):
{
  "isValidDocument": true or false,
  "documentTypeMatch": true or false,
  "confidence": 0-100 (how confident you are this is the correct document type),
  "keyFieldsFound": ["list", "of", "key", "fields", "you", "found", "in", "the", "text"],
  "concerns": ["list", "of", "any", "concerns", "or", "missing", "elements"],
  "summary": "Brief 1-2 sentence summary of what you found and your verification decision"
}`;

  const response = await openrouter.chat.completions.create({
    model: TEXT_MODEL,
    max_tokens: 8192,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  const content = response.choices[0]?.message?.content || "{}";
  return parseAiResponse(content, documentType);
}

function parseAiResponse(content: string, documentType: string): VerificationResult {
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found");

    const parsed = JSON.parse(jsonMatch[0]);
    const confidence = parsed.confidence ?? 50;
    const documentTypeMatch = parsed.documentTypeMatch ?? false;
    const isValidDocument = parsed.isValidDocument ?? false;
    const keyFieldsFound: string[] = parsed.keyFieldsFound ?? [];
    const concerns: string[] = parsed.concerns ?? [];
    const summary: string = parsed.summary ?? "Document has been processed.";

    let status: "verified" | "suspicious" | "pending";
    if (isValidDocument && documentTypeMatch && confidence >= 70) {
      status = "verified";
    } else if (!documentTypeMatch || confidence < 40) {
      status = "suspicious";
    } else {
      status = "pending";
    }

    const label = documentType.replace(/_/g, " ");
    let notes = summary;
    if (status === "verified") {
      notes = `✓ Verified as ${label}. ${summary}`;
    } else if (status === "suspicious") {
      notes = `⚠ Could not confirm this is a ${label}. ${summary}`;
      if (concerns.length > 0) {
        notes += ` Concerns: ${concerns.slice(0, 2).join("; ")}.`;
      }
    } else {
      notes = `Document received and pending manual review. ${summary}`;
    }

    return {
      status,
      notes,
      confidence,
      details: {
        documentTypeMatch,
        keyFieldsFound,
        concerns,
      },
    };
  } catch {
    return {
      status: "pending",
      notes: "Document uploaded successfully. Automated verification encountered an issue — pending manual review.",
      confidence: 0,
      details: {
        documentTypeMatch: false,
        keyFieldsFound: [],
        concerns: ["AI response parsing failed"],
      },
    };
  }
}

export async function verifyDocumentWithAI(
  filePath: string,
  fileName: string,
  documentType: string
): Promise<VerificationResult> {
  const ext = path.extname(fileName).toLowerCase();
  const isImage = [".jpg", ".jpeg", ".png"].includes(ext);
  const isPdf = ext === ".pdf";

  try {
    if (isImage) {
      return await verifyImageDocument(filePath, documentType, fileName);
    } else if (isPdf) {
      const extractedText = await extractPdfText(filePath);
      if (extractedText.trim().length > 100) {
        return await verifyTextDocument(extractedText, documentType);
      } else {
        return {
          status: "pending",
          notes: "PDF uploaded successfully. The PDF appears to be scanned or image-based. Pending manual review.",
          confidence: 0,
          details: {
            documentTypeMatch: false,
            keyFieldsFound: [],
            concerns: ["PDF text extraction returned minimal content — may be a scanned image"],
          },
        };
      }
    } else {
      return {
        status: "pending",
        notes: "Document uploaded. File format requires manual review.",
        confidence: 0,
        details: { documentTypeMatch: false, keyFieldsFound: [], concerns: [] },
      };
    }
  } catch (err) {
    console.error("AI verification error:", err);
    return {
      status: "pending",
      notes: "Document uploaded. Verification service is temporarily unavailable — pending manual review.",
      confidence: 0,
      details: { documentTypeMatch: false, keyFieldsFound: [], concerns: [] },
    };
  }
}
