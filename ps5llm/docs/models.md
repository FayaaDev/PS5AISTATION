# Huihui model files

Use the [pinned Huihui Qwen4-35B-A3B Abliterated GGUF revision](https://huggingface.co/huihui-ai/Huihui-Qwen4-35B-A3B-abliterated-GGUF/tree/c80969426b9e0715ff2a35c19eed74fa55d7b6e5/unsloth/UD-IQ2_XXS). Download both files from `unsloth/UD-IQ2_XXS` under the model's terms. Reserve more than 23,396,782,368 bytes (21.79 GiB) for weights plus space for the runtime and logs.

Run `shasum -a 256 *.gguf` in the download directory. Match the published LFS SHA-256 values:

```text
471d06abd0faea21d9930204739de15d023ddda265b83940dc44ef61e2ddac38  Qwen4-35B-A3B-UD-IQ2_XXS-00001-of-00002.gguf
419b93856e79a6f2338160d98d3b6b75042c57786af92c3010405b7b808dc4b4  Qwen4-35B-A3B-UD-IQ2_XXS-00002-of-00002.gguf
```

The first file is 11,876,524,128 bytes and the second 11,520,258,240 bytes. Use transfer readback when available. Store both under `/data/PS5LM/models/huihui/`. The original Qwen variant uses identical names under `/data/PS5LM/models/`. Never mix the pairs. Pass only shard `00001` to `-m`; the loader discovers the second beside it.
