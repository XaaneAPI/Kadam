import Fastify from "fastify";
import { lessonSchema, tutorRequestSchema } from "../ai-gateway/schemas.js";
import type { TutorProvider } from "../ai-gateway/provider.js";

type Usage = { day: string; count: number };

export function createApp(provider: TutorProvider, options?: { dailyLimit?: number }) {
  const app = Fastify({
    logger: {
      redact: ["req.headers.authorization", "req.body.topic", "res.headers.set-cookie"]
    },
    bodyLimit: 32_768
  });
  const dailyLimit = options?.dailyLimit ?? 20;
  const usage = new Map<string, Usage>();

  app.get("/health", async () => ({ ok: true, provider: provider.name }));
  app.post("/v1/tutor", async (request, reply) => {
    if (process.env.NODE_ENV === "production" && request.headers["x-forwarded-proto"] !== "https")
      return reply.code(426).send({ error: "HTTPS required" });

    const parsed = tutorRequestSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid request" });

    const identity = request.headers["x-student-id"];
    if (typeof identity !== "string" || identity.length < 8)
      return reply.code(401).send({ error: "Authentication required" });

    const day = new Date().toISOString().slice(0, 10);
    const current = usage.get(identity);
    const count = current?.day === day ? current.count : 0;
    if (count >= dailyLimit) return reply.code(429).send({ error: "Daily AI allowance reached" });

    try {
      const lesson = lessonSchema.parse(await provider.generate(parsed.data));
      usage.set(identity, { day, count: count + 1 });
      return reply.send({ lesson, usageUnits: 1, retainedContent: false });
    } catch {
      return reply
        .code(503)
        .send({ error: "Tutor is temporarily unavailable; offline tools still work" });
    }
  });
  return app;
}
