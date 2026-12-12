# Why the weights fit

The two GGUF files total about 21.8 GiB. Each token only uses a subset of the model's experts. With `--moe-stream`, the runtime can keep a working set of expert weights in memory and fetch missing weights from storage. `--moe-cache-mib 8192` reserves 8 GiB for those experts, not for the entire model.

On the recorded folder build, cache misses used software `pread`. Repeating an edit can reuse experts, but patterns in the text also affect how many speculative tokens the model accepts. A faster repeat alone cannot isolate either effect.

The KV cache stores attention state, not weights. Long conversations need more of it. Quantizing keys and values with `q4_0` helps keep that cost down. See [context measurements](context-window.md) and [the cache comparison](../benchmarks/results/qwen4-35b.md).
