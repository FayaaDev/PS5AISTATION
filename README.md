# PS5AIStation

We ran an **uncensored 35B language model on a PlayStation 5**, gave it a **114,688-token context window**, and connected it to a Telegram bot.

This work builds on **[cobanov/PS5LM](https://github.com/cobanov/PS5LM)** ([official site](https://ps5lm.cobanov.dev/)). Our coding agent interacted with the console through **[phantomptr/PS5Upload](https://github.com/phantomptr/ps5upload)** and its MCP server.

## What we wanted to find out

Could we leave a model on the PS5 and talk to it from a phone? The two model files alone took up more than 23 GB. We couldn't keep all the weights in memory at once. Instead, PS5LM read the experts it needed from the internal SSD and kept frequently used weights in an 8 GiB cache.

The first real test was a short reply. Later, the PS5 answered a Telegram message with the 112K profile loaded. The request used 1,220 input tokens and generated 243. **We verified the configured window, not recall across 112K tokens.** We canceled a 107,119-token test because the console had one inference slot and a Telegram message was waiting.

An agent helped us move the files, change profiles, read logs and check the replies. We've kept the [agent workflow](docs/agent-setup.md) alongside the [manual setup](ps5llm/docs/setup.md) so you can use either.

## Choose a project

| Start here | What runs where | Recorded status |
| --- | --- | --- |
| [PS5LLM](ps5llm/README.md) | Model inference and an OpenAI-compatible API on PS5 | Short inference verified on firmware 11.40 |
| [DNS](dns/README.md) | Independent DNS and web services on Ubuntu | Original deployment operational; see the scope of the portable version |
| [Telegram](ps5llm/integrations/telegram/README.md) | Optional Docker bridge on another computer | Delivered replies from the PS5 |
| [Benchmarks](ps5llm/benchmarks/README.md) | Bun client against a running server | [Original Qwen results](ps5llm/benchmarks/results/qwen4-35b.md) |
| [APR investigation](ps5llm/experiments/apr/README.md) | Hardware-assisted streaming experiment | **Help wanted** |

**DNS isn't an inference dependency.** If you already have a compatible PS5LM runtime, go straight to [getting started](docs/getting-started.md). The runtime and weights are external downloads.

## Inside the console

| Component | Recorded configuration |
| --- | --- |
| Model | [Huihui Qwen4-35B-A3B Abliterated](ps5llm/docs/models.md), UD-IQ2_XXS, two GGUF shards |
| Runtime | PS5LLM-MoE folder build, firmware 11.40 |
| Weight reads | Software `pread` from internal SSD |
| Memory | 8 GiB expert cache, `q4_0` key and value caches |
| Context | [32K rollback, 64K baseline, 112K experiment](ps5llm/profiles/README.md) |
| Generation | `ngram-mod` speculative decoding, one slot |

The PS5 generates the text. Telegram and optional web tools use external services. See the [architecture](docs/architecture.md), [glossary](docs/glossary.md) and [FAQ](docs/faq.md).

## Try it with a coding agent

> Read AGENTS.md. Check which prerequisites I already have for PS5LLM. Identify my runtime, loaded model and context window, then verify a short reply before suggesting any profile changes.

See [PS5Upload MCP](docs/ps5upload-mcp.md) for console access. You can also use the [HTTP API](ps5llm/docs/api.md) without MCP.

## Help wanted: APR on PS5 firmware 11.40

The minimal package passed all 2,077 block checks and installed. Launching it produced a black screen before a fresh application log appeared. The working folder build reads weights with `pread`; we have no evidence of hardware APR during inference.

If you recognize the failure, [review the evidence](ps5llm/experiments/apr/README.md) and open an issue with your firmware and observations. **Found a fix? Please submit a pull request** describing what changed and how you verified it.

Next up: compare Huihui decode rates across profiles, measure long-context recall with the slot free, and collect results from other consoles. See [Contributing](CONTRIBUTING.md), [credits](ACKNOWLEDGEMENTS.md) and the [MIT license for original work](LICENSE).
