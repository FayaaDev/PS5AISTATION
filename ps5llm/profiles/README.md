# Inference profiles

| File | Model | Tokens | When to use |
| --- | --- | ---: | --- |
| [huihui-64k.args](huihui-64k.args) | Huihui | 65,536 | First run: short inference verified |
| [huihui-32k.args](huihui-32k.args) | Huihui | 32,768 | Lower context rollback |
| [huihui-112k.args](huihui-112k.args) | Huihui | 114,688 | Largest observed window; short Telegram request verified |
| [original-qwen4-32k.args](original-qwen4-32k.args) | Original Qwen | 32,768 | Switch back to original weights if present |

All four use one slot, an 8 GiB expert cache, Flash Attention, `q4_0` K/V, `ngram-mod` (24–128 draft tokens) and port 8081. [env.txt](env.txt) records the two runtime environment settings. These are PS5LM arguments, one per line, not shell scripts.

The original remote origin in the 64K and 112K profiles was installation-specific. If your build requires one, add `--cors-origins` and the exact allowed origin on separate lines in a private copy. See [loading and rollback](../docs/setup.md) and [context observations](../docs/context-window.md).
