# Troubleshooting

| Symptom | First check |
| --- | --- |
| Launch accepted, no API | Confirm the active title, process and fresh `/data/PS5LM/app.log` and `llama.log` entries. |
| Unknown `--moe-stream` | Compare the installed runtime against [build requirements](prerequisites.md). |
| Huihui missing or unavailable | Check the [picker build](setup.md), exact `huihui/` subfolder and both [shard sizes](models.md). The same filename in the parent folder is a different model. |
| Wrong model or no model on launch | Check **Model to load** and **Load a model at launch**. `app-args.txt` takes priority, then a one-time `model.txt` choice, then the default. An intentional unload skips auto-load for one restart. |
| HTTP 403 from the bridge | Match `LLAMA_ARG_CORS_ORIGINS` in the PS5’s `env.txt` to the bridge’s `PS5LM_URL` origin, restart the app, then [run `--check` from the container](../integrations/telegram/README.md). |
| Telegram appears stuck | Check `/slots` and bridge logs together. Look for a long prefill, an active webhook or another poller. |
| Less context than requested | Check `n_ctx` and fresh startup logs, then try the [32K rollback](../profiles/huihui-32k.args). |
| Packaged title black screen on 11.40 | See [APR findings](../experiments/apr/findings.md). Use the working folder build for comparison. |
