import type { Lesson, TutorRequest } from "./schemas.js";

export interface TutorProvider {
  readonly name: string;
  generate(request: TutorRequest): Promise<Lesson>;
}

export class DisabledProvider implements TutorProvider {
  readonly name = "disabled";

  async generate(): Promise<Lesson> {
    throw new Error("AI service is disabled");
  }
}

/**
 * Any OpenAI-compatible chat-completions endpoint, including Kimi K3 served through
 * airouter.in.
 *
 * Base URL, model id and key are all configuration. Nothing is hardcoded, so the
 * same class works if the routing provider or model changes, and the key never
 * enters the repository or the client bundle — it is read from the server
 * environment and stays server-side.
 */
export class OpenAiCompatibleProvider implements TutorProvider {
  readonly name: string;

  constructor(
    private readonly baseUrl: string,
    private readonly model: string,
    private readonly apiKey: string,
    name = "openai-compatible"
  ) {
    if (!baseUrl) throw new Error("An inference base URL is required");
    if (!model) throw new Error("An inference model id is required");
    if (!apiKey) throw new Error("An inference API key is required");
    this.name = name;
  }

  async generate(request: TutorRequest): Promise<Lesson> {
    const endpoint = `${this.baseUrl.replace(/\/+$/, "")}/chat/completions`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: this.model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "Return only the required lesson JSON. Teach without shaming, guarantees, credential requests, or unsupported official-curriculum claims."
          },
          {
            role: "user",
            content: JSON.stringify({
              topic: request.topic,
              learnerBand: request.learnerBand,
              language: request.language
            })
          }
        ]
      }),
      signal: AbortSignal.timeout(45_000)
    });

    if (!response.ok) {
      // Deliberately does not echo the response body: provider errors can repeat
      // back the Authorization header or prompt content.
      throw new Error(`Inference failed with status ${response.status}`);
    }
    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) throw new Error("Inference returned no lesson");
    return JSON.parse(content) as Lesson;
  }
}

/**
 * Builds the tutor provider from environment configuration.
 *
 * Set these on the server (never in the repository):
 *   KADAMONE_AI_BASE_URL   e.g. https://airouter.in/v1
 *   KADAMONE_AI_MODEL      e.g. kimi-k3
 *   KADAMONE_AI_API_KEY    your airouter.in key
 *
 * With no key configured the tutor is disabled and the free product is unaffected.
 */
export function providerFromEnvironment(
  env: Record<string, string | undefined> = process.env
): TutorProvider {
  const apiKey = env.KADAMONE_AI_API_KEY;
  if (!apiKey) return new DisabledProvider();

  const baseUrl = env.KADAMONE_AI_BASE_URL ?? "https://airouter.in/v1";
  const model = env.KADAMONE_AI_MODEL ?? "kimi-k3";
  return new OpenAiCompatibleProvider(baseUrl, model, apiKey, `airouter:${model}`);
}

export class VllmProvider implements TutorProvider {
  readonly name = "self-hosted-vllm";

  constructor(
    private readonly endpoint: string,
    private readonly model: string
  ) {}

  async generate(request: TutorRequest): Promise<Lesson> {
    const response = await fetch(`${this.endpoint}/v1/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model: this.model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "Return only the required lesson JSON. Teach without shaming, guarantees, credential requests, or unsupported official-curriculum claims."
          },
          {
            role: "user",
            content: JSON.stringify({
              topic: request.topic,
              learnerBand: request.learnerBand,
              language: request.language
            })
          }
        ]
      }),
      signal: AbortSignal.timeout(45_000)
    });
    if (!response.ok) throw new Error(`Inference failed with status ${response.status}`);
    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) throw new Error("Inference returned no lesson");
    return JSON.parse(content) as Lesson;
  }
}
