import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable, onboardingTasksTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";
import { UpdateMeBody } from "@workspace/api-zod";
import { getTasksForJobRole } from "../lib/taskTemplates";

const router: IRouter = Router();

router.get("/users/me", requireAuth, async (req, res): Promise<void> => {
  const clerkUserId = (req as any).clerkUserId as string;

  let [user] = await db.select().from(usersTable).where(eq(usersTable.clerkUserId, clerkUserId));

  if (!user) {
    const email = (req as any).auth?.sessionClaims?.email as string || "";
    const name = (req as any).auth?.sessionClaims?.fullName as string || email.split("@")[0] || "New Hire";

    [user] = await db.insert(usersTable).values({
      clerkUserId,
      email,
      name,
      role: "new_hire",
    }).returning();

    const tasks = getTasksForJobRole(null);
    if (tasks.length > 0) {
      await db.insert(onboardingTasksTable).values(
        tasks.map((t) => ({
          userId: user.id,
          title: t.title,
          description: t.description,
          category: t.category,
          status: "pending",
          orderIndex: t.orderIndex,
        }))
      );
    }
  }

  res.json(user);
});

router.put("/users/me", requireAuth, async (req, res): Promise<void> => {
  const clerkUserId = (req as any).clerkUserId as string;
  const parsed = UpdateMeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(usersTable).where(eq(usersTable.clerkUserId, clerkUserId));
  const hadJobRole = !!existing?.jobRole;
  const newJobRole = parsed.data.jobRole;

  const [user] = await db
    .update(usersTable)
    .set(parsed.data)
    .where(eq(usersTable.clerkUserId, clerkUserId))
    .returning();

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  if (!hadJobRole && newJobRole) {
    await db.delete(onboardingTasksTable).where(eq(onboardingTasksTable.userId, user.id));
    const tasks = getTasksForJobRole(newJobRole);
    if (tasks.length > 0) {
      await db.insert(onboardingTasksTable).values(
        tasks.map((t) => ({
          userId: user.id,
          title: t.title,
          description: t.description,
          category: t.category,
          status: "pending",
          orderIndex: t.orderIndex,
        }))
      );
    }
  }

  res.json(user);
});

export default router;
