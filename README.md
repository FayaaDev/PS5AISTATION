# PS5AIStation

We ran an **uncensored 35B language model on a PlayStation 5**, gave it a **114,688-token context window**, and connected it to a Telegram bot.

This work builds on **[cobanov/PS5LM](https://github.com/cobanov/PS5LM)** ([official site](https://ps5lm.cobanov.dev/)). Our coding agent interacted with the console through **[phantomptr/PS5Upload](https://github.com/phantomptr/ps5upload)** and its MCP server.

![PS5AIStation architecture: Telegram connects to PS5LM on the PS5 through a Docker bridge. PS5Upload MCP connects separately for console management.](docs/ps5aistation-architecture.svg)

## Choose a project

| Start here | What runs where | Recorded status |
| --- | --- | --- |
| [PS5LLM](ps5llm/README.md) | Model inference and an OpenAI-compatible API on PS5 | Short inference verified on firmware 11.40 |
| [DNS](dns/README.md) | Independent DNS and web services on Ubuntu | Original deployment operational; see the scope of the portable version |
| [Telegram](ps5llm/integrations/telegram/README.md) | Optional Docker bridge on another computer | Delivered replies from the PS5 |
| [Benchmarks](ps5llm/benchmarks/README.md) | Bun client against a running server | [Original Qwen results](ps5llm/benchmarks/results/qwen4-35b.md) |
| [APR investigation](ps5llm/experiments/apr/README.md) | Hardware-assisted streaming experiment | **PR Welcomed** |

**Open PS5LLM-MoE to start Huihui Qwen4-35B at 112K.** After [one-time setup](ps5llm/docs/setup.md), the app loads the model on every fresh launch. No PC, PS5Upload or DNS service is needed to start it. The runtime and weights are external downloads.

## Inside the console

| Component | Recorded configuration |
| --- | --- |
| Model | [Huihui Qwen4-35B-A3B Abliterated](ps5llm/docs/models.md), UD-IQ2_XXS, two GGUF shards |
| Runtime | PS5LLM-MoE folder build, firmware 11.40 |
| Weight reads | Software `pread` from internal SSD |
| Memory | 8 GiB expert cache, `q4_0` key and value caches |
| Context | [112K](ps5llm/profiles/README.md) |
| Generation | `ngram-mod` speculative decoding, one slot |

The PS5 generates the text. Telegram and optional web tools use external services. See the [architecture](docs/architecture.md), [glossary](docs/glossary.md) and [FAQ](docs/faq.md).

## Try it with a coding agent

> Read AGENTS.md. Check which prerequisites I already have for PS5LLM. Identify my runtime, loaded model and context window, then verify a short reply before suggesting any profile changes.

See [PS5Upload MCP](docs/ps5upload-mcp.md) for console access. You can also use the [HTTP API](ps5llm/docs/api.md) without MCP.

## APR on PS5 firmware 11.40

**APR is the PS5’s hardware-assisted way to move data from the internal SSD into memory.** [PS5LM can use it](https://github.com/cobanov/PS5LM/blob/95dc512fc3b469341e8f42e72203ec0df78b08b1/docs/APR-TURBO.md) to start loading parts of a model while the GPU is still working.

Our 35B model takes up about 21.8 GiB on disk. It’s a Mixture-of-Experts model, which means each token uses only a subset of the model’s weights, called *experts*. We keep 8 GiB of expert weights in memory. When the model needs an expert that isn’t in that cache, it has to fetch the weights from the SSD. If APR can bring them in early enough, the GPU spends less time waiting between tokens.

**What happened on 11.40:** Our working build streams weights using software `pread` calls. The package we built to test APR installed but launched to a black screen before the app wrote a startup log. We couldn’t verify hardware APR or measure a speedup on this console.

If you recognize the failure, [review the evidence](ps5llm/experiments/apr/README.md) and open an issue with your firmware and observations. **Found a fix? Please submit a pull request** describing what changed and how you verified it.

 See [Contributing](CONTRIBUTING.md), [credits](ACKNOWLEDGEMENTS.md) and the [MIT license for original work](LICENSE).
