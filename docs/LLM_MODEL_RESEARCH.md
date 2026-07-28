# Open-weight tutor model research

Accessed 2026-07-28. This is a source-based shortlist, not measured endorsement.

| Model                 | Official source                                                                    | Licence                     | Scale/context               | Relevant strengths and constraints                                                                                                                      |
| --------------------- | ---------------------------------------------------------------------------------- | --------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Microsoft Phi-4       | [model card](https://huggingface.co/microsoft/phi-4)                               | MIT                         | 14B, 16K                    | Manageable candidate for reasoning/programming; model card says primarily English, so Hindi needs testing.                                              |
| Google Gemma 3        | [model card](https://ai.google.dev/gemma/docs/core/model_card_3)                   | Gemma terms                 | 1B/4B/12B/27B; 128K for 4B+ | 140+ languages and multiple deployable sizes; custom licence/terms require legal review.                                                                |
| Mistral Small 3.1 24B | [model card](https://huggingface.co/mistralai/Mistral-Small-3.1-24B-Instruct-2503) | Apache-2.0                  | 24B, 128K                   | Official card includes Hindi and Bengali, JSON/function calling, and vLLM guidance; full precision is too large for ordinary PCs but service-side only. |
| Meta Llama 3.3 70B    | [model card](https://huggingface.co/meta-llama/Llama-3.3-70B-Instruct)             | Llama 3.3 Community Licence | 70B, 128K                   | Hindi listed among supported languages; larger serving cost and custom licence.                                                                         |
| DeepSeek-V3.1         | [model card](https://huggingface.co/deepseek-ai/DeepSeek-V3.1)                     | MIT                         | 685B total, 128K            | Strong research candidate but infeasible for the first single-server budget without substantial GPU infrastructure.                                     |
| Qwen3.5-27B           | [model card](https://huggingface.co/Qwen/Qwen3.5-27B)                              | Apache-2.0                  | 27B, long-context family    | Promising multilingual/tool-use candidate; deployment support and Indian-language tutoring quality require direct bake-off.                             |

Each candidate must be tested on mathematics, programming, databases, operating systems, networks, security, AI/data science, electronics/digital logic, factual correction, hint-only requests, English, Hindi, and Hinglish. Model-card benchmark claims are not substituted for the project’s tutor rubric.

No checkpoint was downloaded: target disk, RAM, VRAM, bandwidth, concurrency, and production GPU are unknown.
