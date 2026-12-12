# Repeating the benchmark

Install Bun. From the repository root, set the server root and the **full** model ID from `/v1/models`. Wait for the single slot to be idle.

```sh
export PS5LM_URL=http://console.home.arpa:8081
export PS5LM_MODEL=/data/PS5LM/models/huihui/Qwen4-35B-A3B-UD-IQ2_XXS-00001-of-00002.gguf
bun ps5llm/benchmarks/decode-benchmark.mjs "$PS5LM_MODEL"
```

The [script](decode-benchmark.mjs) checks the model ID, warms up with eight tokens, then alternates a code edit and a prose prompt twice. It uses `/apply-template` and `/completion` with temperature zero, prompt caching disabled and up to 256 generated tokens. Trial 1 is the first measured run after warmup, not a cold boot.

Save the JSON lines alongside firmware, title, runtime, quantization, context, cache sizes, speculative decoding and memory headroom. Compare `prefillTps` and `decodeTps` separately. `draftTokens` and `acceptedDraftTokens` may be absent on some builds. See the [original Qwen record](results/qwen4-35b.md).
