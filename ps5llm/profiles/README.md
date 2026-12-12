# Inference profiles

The standard is [auto-load](autoload.json) on the [patched folder title](../docs/setup.md). Merge these two keys into `settings.json` or set them in the app. The picker embeds the 112K arguments; `.args` files are for reference and manual overrides.

| File | Model | Tokens | When to use |
| --- | --- | ---: | --- |
| [huihui-112k.args](huihui-112k.args) | Huihui | 114,688 | Default on launch; short inference verified |
| [huihui-64k.args](huihui-64k.args) | Huihui | 65,536 | Manual fallback |
| [huihui-32k.args](huihui-32k.args) | Huihui | 32,768 | Lower context rollback |
| [original-qwen4-32k.args](original-qwen4-32k.args) | Original Qwen | 32,768 | Switch back to original weights if present |

All four use one slot, an 8 GiB expert cache, Flash Attention, `q4_0` K/V, `ngram-mod` (24–128 draft tokens) and port 8081. [env.txt](env.txt) records the two runtime environment settings. These are PS5LM arguments, one per line, not shell scripts.

Remote origins are installation-specific. For [Telegram](../integrations/telegram/README.md), set `LLAMA_ARG_CORS_ORIGINS` in the console’s `env.txt` so it survives profile changes and auto-load. See [loading and rollback](../docs/setup.md) and [context observations](../docs/context-window.md).
