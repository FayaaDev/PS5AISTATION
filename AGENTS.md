# Working in PS5AIStation

Read README.md, then follow the closest project guide. Work from the repository root unless a guide specifies another directory.

| Request | Start with |
| --- | --- |
| DNS or local web service | [dns/AGENTS.md](dns/AGENTS.md) |
| Model, runtime or inference | [ps5llm/AGENTS.md](ps5llm/AGENTS.md) |
| Telegram | [integration guide](ps5llm/integrations/telegram/AGENTS.md) |
| Console access | [PS5Upload](docs/ps5upload-mcp.md) |
| Performance | [benchmarks](ps5llm/benchmarks/README.md) |
| Black screen or APR | [experiment record](ps5llm/experiments/apr/README.md) |

1. Identify the goal and the host running each component. Discover missing addresses, firmware, title and model from the user or their environment. Never assume the recorded setup is still running.
2. Start with read-only checks. DNS and LLM are independent. A working API is enough for client work.
3. Preserve existing configuration and credentials. Keep actual addresses, tokens, logs, dumps and weights outside Git. Use the examples for documentation.
4. Verify the requested outcome. Report observed evidence, environment, limitations and rollback. Distinguish a mocked or offline result from a real console reply.

Use Bun for JS, Docker Compose for services and uv for local Python. Run `bun run checks.mjs` and `bun test` from the root. When moving files, update the matching guides, Compose mounts and offline instructions.
