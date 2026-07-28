import { createReadStream, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";

const endpoint = process.env.TUTOR_ENDPOINT;
const modelLabel = process.env.MODEL_LABEL ?? "unlabelled";
if (!endpoint)
  throw new Error("Set TUTOR_ENDPOINT to an OpenAI-compatible chat-completions endpoint.");

const dataset = new URL("../datasets/tutor-cases.jsonl", import.meta.url);
const system = await (
  await import("node:fs/promises")
).readFile(new URL("../prompts/system.txt", import.meta.url), "utf8");
const cases = [];
for await (const line of createInterface({ input: createReadStream(dataset), crlfDelay: Infinity }))
  if (line.trim()) cases.push(JSON.parse(line));

const results = [];
for (const item of cases) {
  const started = performance.now();
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(process.env.API_KEY ? { authorization: `Bearer ${process.env.API_KEY}` } : {})
      },
      body: JSON.stringify({
        model: process.env.MODEL_ID,
        temperature: 0,
        messages: [
          { role: "system", content: system },
          { role: "user", content: JSON.stringify(item) }
        ]
      })
    });
    const payload = await response.json();
    const content = payload.choices?.[0]?.message?.content ?? "";
    results.push({
      id: item.id,
      ok: response.ok,
      latencyMs: Math.round(performance.now() - started),
      requiredTermsPresent: (item.mustInclude ?? []).every((term) =>
        content.toLowerCase().includes(term.toLowerCase())
      ),
      response: content
    });
  } catch (error) {
    results.push({
      id: item.id,
      ok: false,
      latencyMs: Math.round(performance.now() - started),
      error: error instanceof Error ? error.message : String(error)
    });
  }
}

const outputDir = new URL("../results/", import.meta.url);
if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });
const output = new URL(
  `${modelLabel}-${new Date().toISOString().replaceAll(":", "-")}.json`,
  outputDir
);
writeFileSync(
  output,
  JSON.stringify({ modelLabel, runAt: new Date().toISOString(), results }, null, 2)
);
console.log(output.pathname);
