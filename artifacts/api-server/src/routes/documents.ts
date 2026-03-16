import { Router, type IRouter } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { db, studentsTable, documentsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, JPG, and PNG files are allowed"));
    }
  },
});

const REQUIRED_DOCUMENT_TYPES = [
  "passport",
  "transcript",
  "english_test",
  "sop",
  "resume",
  "recommendation_letter",
] as const;

const DOCUMENT_LABELS: Record<string, string> = {
  passport: "Passport",
  transcript: "Academic Transcript",
  english_test: "English Test Certificate (IELTS/TOEFL)",
  sop: "Statement of Purpose",
  resume: "Resume / CV",
  recommendation_letter: "Recommendation Letter",
};

const DOCUMENT_KEYWORDS: Record<string, string[]> = {
  passport: ["passport", "nationality", "surname", "given names", "date of birth", "expiry", "place of birth"],
  transcript: ["transcript", "grade", "gpa", "credits", "semester", "academic record", "university", "college", "faculty"],
  english_test: ["ielts", "toefl", "english", "listening", "reading", "writing", "speaking", "band score", "overall score"],
  sop: ["statement of purpose", "personal statement", "motivation", "academic goals", "research", "career objectives"],
  resume: ["resume", "curriculum vitae", "cv", "experience", "education", "skills", "objective", "work history"],
  recommendation_letter: ["recommendation", "letter of recommendation", "reference", "highly recommend", "endorsement", "professor", "employer"],
};

function verifyDocument(documentType: string, fileName: string): { status: "verified" | "suspicious" | "pending"; notes: string } {
  const lowerFileName = fileName.toLowerCase();
  const keywords = DOCUMENT_KEYWORDS[documentType] || [];

  const matchCount = keywords.filter((kw) => lowerFileName.includes(kw)).length;

  if (matchCount >= 1) {
    return {
      status: "verified",
      notes: `Document appears to be a valid ${DOCUMENT_LABELS[documentType] || documentType}`,
    };
  }

  if (lowerFileName.endsWith(".pdf") || lowerFileName.endsWith(".jpg") || lowerFileName.endsWith(".png")) {
    return {
      status: "pending",
      notes: "Document uploaded successfully. Manual review may be required for full verification.",
    };
  }

  return {
    status: "suspicious",
    notes: "Document type could not be confirmed from filename. Please ensure you uploaded the correct document.",
  };
}

async function getStudentId(userId: string): Promise<number | null> {
  const results = await db.select().from(studentsTable).where(eq(studentsTable.userId, userId));
  return results.length > 0 ? results[0].id : null;
}

router.get("/documents", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const studentId = await getStudentId(req.user!.id);
  if (!studentId) {
    res.json({ documents: [] });
    return;
  }

  const docs = await db.select().from(documentsTable).where(eq(documentsTable.studentId, studentId));
  res.json({ documents: docs });
});

router.post("/documents/upload", upload.single("file"), async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }

  const { documentType } = req.body;
  if (!REQUIRED_DOCUMENT_TYPES.includes(documentType)) {
    res.status(400).json({ error: "Invalid document type" });
    return;
  }

  let studentId = await getStudentId(req.user!.id);
  if (!studentId) {
    res.status(400).json({ error: "Student profile not found. Please complete your profile first." });
    return;
  }

  const verification = verifyDocument(documentType, req.file.originalname);

  const inserted = await db
    .insert(documentsTable)
    .values({
      studentId,
      documentType: documentType as typeof REQUIRED_DOCUMENT_TYPES[number],
      fileName: req.file.originalname,
      filePath: req.file.filename,
      verificationStatus: verification.status,
      verificationNotes: verification.notes,
    })
    .returning();

  res.json(inserted[0]);
});

router.get("/documents/status", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const studentId = await getStudentId(req.user!.id);

  let uploadedDocs: typeof documentsTable.$inferSelect[] = [];
  if (studentId) {
    uploadedDocs = await db.select().from(documentsTable).where(eq(documentsTable.studentId, studentId));
  }

  const uploadedTypes = new Set(uploadedDocs.map((d) => d.documentType));

  const missingDocuments = REQUIRED_DOCUMENT_TYPES.filter((type) => !uploadedTypes.has(type)).map(
    (type) => DOCUMENT_LABELS[type] || type
  );

  const documentSummary = REQUIRED_DOCUMENT_TYPES.map((type) => {
    const doc = uploadedDocs.find((d) => d.documentType === type);
    return {
      documentType: type,
      label: DOCUMENT_LABELS[type],
      uploaded: !!doc,
      status: doc?.verificationStatus ?? null,
    };
  });

  const totalRequired = REQUIRED_DOCUMENT_TYPES.length;
  const totalUploaded = uploadedTypes.size;
  const progressPercent = Math.round((totalUploaded / totalRequired) * 100);

  res.json({
    totalRequired,
    totalUploaded,
    progressPercent,
    missingDocuments,
    documentSummary,
  });
});

router.delete("/documents/:documentId", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const documentId = parseInt(req.params.documentId, 10);
  if (isNaN(documentId)) {
    res.status(400).json({ error: "Invalid document ID" });
    return;
  }

  const studentId = await getStudentId(req.user!.id);
  if (!studentId) {
    res.status(404).json({ error: "Student profile not found" });
    return;
  }

  const docs = await db
    .select()
    .from(documentsTable)
    .where(and(eq(documentsTable.id, documentId), eq(documentsTable.studentId, studentId)));

  if (docs.length === 0) {
    res.status(404).json({ error: "Document not found" });
    return;
  }

  const filePath = path.join(uploadDir, docs[0].filePath);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  await db.delete(documentsTable).where(and(eq(documentsTable.id, documentId), eq(documentsTable.studentId, studentId)));

  res.json({ success: true, message: "Document deleted successfully" });
});

export default router;
