import { Router, type IRouter } from "express";
import { db, studentsTable, insertStudentSchema } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/students/profile", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const userId = req.user!.id;
  const results = await db.select().from(studentsTable).where(eq(studentsTable.userId, userId));

  if (results.length === 0) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  res.json(results[0]);
});

router.post("/students/profile", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const userId = req.user!.id;
  const parsed = insertStudentSchema.safeParse({ ...req.body, userId });

  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.issues });
    return;
  }

  const existing = await db.select().from(studentsTable).where(eq(studentsTable.userId, userId));

  if (existing.length > 0) {
    const updated = await db
      .update(studentsTable)
      .set({
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        destinationCountry: parsed.data.destinationCountry,
        intendedProgram: parsed.data.intendedProgram,
      })
      .where(eq(studentsTable.userId, userId))
      .returning();
    res.json(updated[0]);
  } else {
    const inserted = await db.insert(studentsTable).values(parsed.data).returning();
    res.json(inserted[0]);
  }
});

export default router;
