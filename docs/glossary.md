# Terms used in the experiments

| Term | Meaning here |
| --- | --- |
| MoE | A mixture-of-experts model routes each token through selected groups of weights. 35B describes the total parameter count; A3B denotes roughly 3B active per token. |
| GGUF / shard | A model file format / one part of a split file. Keep both parts together and open the first. |
| Quantization | A compact representation of numbers. `UD-IQ2_XXS` describes these weights; `q4_0` here describes cached attention data. |
| Expert cache | Recently used expert weights in memory. A hit avoids reading those weights from SSD. |
| KV cache | Attention keys and values for tokens already processed. Reusing a matching prefix saves prompt work. |
| Flash Attention | A way to compute attention with less intermediate memory traffic. |
| Context / slot | The shared token budget for input and output / a request-processing lane on the server. |
| Prefill / decode | Processing input tokens / generating the reply. Their rates measure different work. |
| Speculative decoding | Propose candidate tokens, then have the model verify them. `ngram-mod` uses patterns in previous text. |
| `pread` / APR | Software reads at specific file offsets / the hardware-assisted path investigated separately. |
| MCP | Model Context Protocol, the interface between a coding agent and tools such as PS5Upload. |
