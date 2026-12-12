# Frequently asked questions

**Does a stock PS5 run this repository directly?** No. These are profiles and clients for a compatible PS5LM environment. Start with [runtime requirements](../ps5llm/docs/prerequisites.md).

**Do I need another server?** A direct client can use the PS5 API. The optional Telegram bridge needs a host that can reach both Telegram and the console. DNS is separate.

**Does 112K mean 112,000 words?** No. The limit is 114,688 tokens, including the prompt and reply. Token counts depend on the text and tokenizer.

**Should I expect 86.9 tokens/s?** That result came from a repeated code edit on original Qwen at 8K. See the [benchmark table](../ps5llm/benchmarks/results/qwen4-35b.md) before comparing speeds.

**Is hardware APR required?** No. Software `pread` served the recorded requests. See the [investigation](../ps5llm/experiments/apr/README.md).
