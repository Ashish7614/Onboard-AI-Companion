import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, usersTable, onboardingTasksTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";
import { CompleteTaskParams, UncompleteTaskParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/tasks", requireAuth, async (req, res): Promise<void> => {
  const clerkUserId = (req as any).clerkUserId as string;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkUserId, clerkUserId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const tasks = await db
    .select()
    .from(onboardingTasksTable)
    .where(eq(onboardingTasksTable.userId, user.id))
    .orderBy(onboardingTasksTable.orderIndex);

  res.setHeader("Cache-Control", "no-store");
  res.json(tasks);
});

router.post("/tasks/:id/complete", requireAuth, async (req, res): Promise<void> => {
  const clerkUserId = (req as any).clerkUserId as string;
  const params = CompleteTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkUserId, clerkUserId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const [task] = await db
    .update(onboardingTasksTable)
    .set({ status: "completed", completedAt: new Date() })
    .where(and(eq(onboardingTasksTable.id, params.data.id), eq(onboardingTasksTable.userId, user.id)))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json(task);
});

router.post("/tasks/:id/uncomplete", requireAuth, async (req, res): Promise<void> => {
  const clerkUserId = (req as any).clerkUserId as string;
  const params = UncompleteTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkUserId, clerkUserId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const [task] = await db
    .update(onboardingTasksTable)
    .set({ status: "pending", completedAt: null })
    .where(and(eq(onboardingTasksTable.id, params.data.id), eq(onboardingTasksTable.userId, user.id)))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json(task);
});

export default router;
