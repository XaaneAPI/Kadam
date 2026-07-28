import { DisabledProvider, VllmProvider } from "../ai-gateway/provider.js";
import { createApp } from "./app.js";

const endpoint = process.env.INFERENCE_BASE_URL;
const model = process.env.INFERENCE_MODEL;
const provider = endpoint && model ? new VllmProvider(endpoint, model) : new DisabledProvider();
const app = createApp(provider, { dailyLimit: Number(process.env.DAILY_AI_LIMIT ?? 20) });

await app.listen({ host: process.env.HOST ?? "127.0.0.1", port: Number(process.env.PORT ?? 8787) });
