# PS5LLM

Use [PS5LM](https://ps5lm.cobanov.dev/) on a compatible console to serve a local language model. This directory contains the experiment profiles, API examples, benchmark and optional Telegram client. It does not contain the engine or model.

1. Check [runtime compatibility](docs/prerequisites.md) and [model hashes](docs/models.md).
2. [Set up the model picker and auto-load](docs/setup.md) once. Opening **PS5LLM-MoE** then starts **Huihui Qwen4 35B** with a 114,688-token context.
3. [Verify the active slot](docs/verification.md) and send an [API request](docs/api.md).
4. Optionally connect [Telegram](integrations/telegram/README.md) or [measure throughput](benchmarks/README.md).

Read [how expert streaming works](docs/expert-streaming.md), [context limits](docs/context-window.md) and the [system architecture](../docs/architecture.md). For failures, start with [troubleshooting](docs/troubleshooting.md). The [APR record](experiments/apr/README.md) describes a separate failed package experiment.
