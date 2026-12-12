# Original Qwen4-35B-A3B · UD-IQ2_XXS

Firmware 11.40, folder title `PPSA99578`, 8,192-token context, software `pread`, `q4_0` KV and `ngram-mod`. Only expert cache size changed. Values are generated tokens per second, not prompt processing rates.

| Prompt | 6 GiB | 8 GiB |
| --- | ---: | ---: |
| Code edit, first | 15.3 | 33.1 |
| Prose, first | 12.9 | 24.7 |
| Code edit, repeat | 31.9 | 86.9 |
| Prose, repeat | 22.6 | 28.7 |

The 8 GiB run had 1.38 GiB free after testing. The peak belongs to one repeated edit. The original summary did not preserve prefill rates or per-request token counts. There is no corresponding Huihui 112K throughput measurement.

MTP2 hit an assertion with the compact attention cache. Disabling that cache let it run, but the combined test at 6 GiB did not outperform `ngram-mod` alone. [Repeat the prompts](../README.md) before comparing another build.
