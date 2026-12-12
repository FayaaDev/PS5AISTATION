# Troubleshooting

| Symptom | First check |
| --- | --- |
| Launch accepted, no API | Confirm the active title, process and fresh `/data/PS5LM/app.log` and `llama.log` entries. |
| Unknown `--moe-stream` | Compare the installed runtime against [build requirements](prerequisites.md). |
| Different model after restart | Check the shared `app-args.txt`, full path and second shard. The disabled override is not read on cold start. |
| HTTP 403 from the bridge | Compare the exact scheme, host and port used by the container with the server's allowed origins. TCP connectivity alone is insufficient. |
| Telegram appears stuck | Check `/slots` and bridge logs together. Look for a long prefill, an active webhook or another poller. |
| Less context than requested | Check `n_ctx` and fresh startup logs, then try the [32K rollback](../profiles/huihui-32k.args). |
| Packaged title black screen on 11.40 | See [APR findings](../experiments/apr/findings.md). Use the working folder build for comparison. |
