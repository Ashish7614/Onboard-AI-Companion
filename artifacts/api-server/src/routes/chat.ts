import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, usersTable, chatMessagesTable, onboardingTasksTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";
import { SendChatMessageBody } from "@workspace/api-zod";
import OpenAI from "openai";

const router: IRouter = Router();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

function buildSystemPrompt(user: { name: string; role: string; department?: string | null; jobRole?: string | null; startDate?: string | null }, tasks: { title: string; status: string; category: string }[]): string {
  const completed = tasks.filter((t) => t.status === "completed").length;
  const total = tasks.length;
  const pending = tasks.filter((t) => t.status !== "completed").map((t) => t.title).slice(0, 5).join(", ");

  return `You are an AI onboarding companion for ${user.name}, a new hire at an IT company. You are warm, knowledgeable, and helpful — like a friendly senior colleague.

Employee details:
- Name: ${user.name}
- Role: ${user.jobRole || user.role}
- Department: ${user.department || "Not specified"}
- Start Date: ${user.startDate || "Not specified"}
- Onboarding progress: ${completed}/${total} tasks completed

Pending tasks include: ${pending || "none"}

Your job is to:
1. Answer questions about company policies, procedures, and processes
2. Help the employee understand their onboarding tasks
3. Provide guidance on IT setup, tools, and workflows
4. Offer support and encouragement during the onboarding journey
5. Answer questions about cybersecurity best practices and compliance

Keep responses concise, friendly, and practical. If you're unsure about something company-specific, acknowledge it and suggest who they might ask.`;
}

router.get("/chat/messages", requireAuth, async (req, res): Promise<void> => {
  const clerkUserId = (req as any).clerkUserId as string;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkUserId, clerkUserId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const messages = await db
    .select()
    .from(chatMessagesTable)
    .where(eq(chatMessagesTable.userId, user.id))
    .orderBy(asc(chatMessagesTable.createdAt));

  res.setHeader("Cache-Control", "no-store");
  res.json(messages);
});

router.post("/chat/send", requireAuth, async (req, res): Promise<void> => {
  const clerkUserId = (req as any).clerkUserId as string;
  const parsed = SendChatMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkUserId, clerkUserId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const tasks = await db.select().from(onboardingTasksTable).where(eq(onboardingTasksTable.userId, user.id));

  await db.insert(chatMessagesTable).values({
    userId: user.id,
    role: "user",
    content: parsed.data.content,
  });

  const history = await db
    .select()
    .from(chatMessagesTable)
    .where(eq(chatMessagesTable.userId, user.id))
    .orderBy(asc(chatMessagesTable.createdAt));

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = history.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  let fullResponse = "";

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: buildSystemPrompt(user, tasks) },
        ...messages,
      ],
      stream: true,
      max_tokens: 1024,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) {
        fullResponse += delta;
        res.write(`data: ${JSON.stringify({ content: delta })}\n\n`);
      }
    }

    await db.insert(chatMessagesTable).values({
      userId: user.id,
      role: "assistant",
      content: fullResponse,
    });

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err: any) {
    const message = err?.message ?? "Unknown AI service error";
    const status = err?.status ?? err?.statusCode ?? "";
    req.log.error({ err, status }, `OpenAI error: ${message}`);
    res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
    res.end();
  }
});

router.post("/chat/clear", requireAuth, async (req, res): Promise<void> => {
  const clerkUserId = (req as any).clerkUserId as string;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkUserId, clerkUserId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  await db.delete(chatMessagesTable).where(eq(chatMessagesTable.userId, user.id));
  res.json({ success: true });
});

export default router;
