# Preliminary LLM decision

Accessed 2026-07-28.

There is **no final production model selection**. Mistral Small 3.1 24B and Qwen3.5-27B are the first bake-off candidates because their official cards describe permissive Apache-2.0 licensing and service-relevant multilingual/structured capabilities at a size more feasible than 70B or 685B alternatives. Phi-4 is the lower-resource fallback candidate, with Hindi quality treated as an explicit risk.

The gateway speaks an OpenAI-compatible provider interface and is not permanently bound to model or engine. vLLM is a preliminary serving target only for a model/revision it officially supports at deployment time. Promotion requires passing the automated dataset, human rubric, safety review, licence review, and measured hardware capacity test.

Known unresolved issues: Hindi/Hinglish pedagogy, hallucination rate, JSON reliability, quantised quality, concurrency, cost, target GPU, fallback failover, authentication, and abuse monitoring.
