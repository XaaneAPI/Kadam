# Tutor model bake-off

Status: **blocked on GPU infrastructure and deployable model endpoints**.

The repository contains 27 representative JSONL cases, a safety/pedagogy system prompt, a ten-dimension rubric, and an endpoint runner under `ai-evaluation/`. It records raw responses, required-term checks, schema-related output, and latency. Human reviewers must score factual correctness, reasoning, pedagogy, language, hints, hallucinations, and safety.

Required run metadata: exact model/revision, serving engine/version, quantisation, GPU/driver, VRAM, prompt/output tokens, time to first token, end-to-end latency, throughput, concurrency, failures, and estimated infrastructure cost per useful interaction.

No latency, VRAM, throughput, concurrency, quality score, or winner is reported because no target device was available. Results must be checked in before changing the decision from preliminary to final.
