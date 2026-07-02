import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, usersTable, onboardingTasksTable } from "@workspace/db";
import { requireAdmin } from "../middlewares/requireAuth";
import { GetAdminUserTasksParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/admin/users", requireAdmin, async (req, res): Promise<void> => {
  const users = await db.select().from(usersTable).orderBy(usersTable.createdAt);

  const result = await Promise.all(
    users.map(async (user) => {
      const tasks = await db.select().from(onboardingTasksTable).where(eq(onboardingTasksTable.userId, user.id));
      const total = tasks.length;
      const completed = tasks.filter((t) => t.status === "completed").length;
      return {
        ...user,
        totalTasks: total,
        completedTasks: completed,
        progressPercent: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    })
  );

  res.json(result);
});

router.get("/admin/stats", requireAdmin, async (req, res): Promise<void> => {
  const users = await db.select().from(usersTable).orderBy(usersTable.createdAt);

  const userStats = await Promise.all(
    users.map(async (user) => {
      const tasks = await db.select().from(onboardingTasksTable).where(eq(onboardingTasksTable.userId, user.id));
      const total = tasks.length;
      const completed = tasks.filter((t) => t.status === "completed").length;
      return {
        department: user.department || "Unassigned",
        progressPercent: total > 0 ? Math.round((completed / total) * 100) : 0,
        fullyCompleted: total > 0 && completed === total,
      };
    })
  );

  const totalUsers = users.length;
  const completedOnboarding = userStats.filter((u) => u.fullyCompleted).length;
  const inProgressOnboarding = userStats.filter((u) => !u.fullyCompleted && u.progressPercent > 0).length;
  const averageProgress = totalUsers > 0
    ? Math.round(userStats.reduce((sum, u) => sum + u.progressPercent, 0) / totalUsers)
    : 0;

  const deptMap = new Map<string, { count: number; totalProgress: number }>();
  for (const u of userStats) {
    const existing = deptMap.get(u.department) || { count: 0, totalProgress: 0 };
    deptMap.set(u.department, {
      count: existing.count + 1,
      totalProgress: existing.totalProgress + u.progressPercent,
    });
  }

  const byDepartment = Array.from(deptMap.entries()).map(([department, data]) => ({
    department,
    count: data.count,
    averageProgress: Math.round(data.totalProgress / data.count),
  }));

  res.json({
    totalUsers,
    completedOnboarding,
    inProgressOnboarding,
    averageProgress,
    byDepartment,
  });
});

router.get("/admin/users/:userId/tasks", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;
  const userId = parseInt(raw, 10);
  if (isNaN(userId)) {
    res.status(400).json({ error: "Invalid userId" });
    return;
  }

  const tasks = await db
    .select()
    .from(onboardingTasksTable)
    .where(eq(onboardingTasksTable.userId, userId))
    .orderBy(onboardingTasksTable.orderIndex);

  res.json(tasks);
});

export default router;
