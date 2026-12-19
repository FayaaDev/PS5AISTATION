# Send the first message

Use the console base URL from [verification](verification.md). Replace the example ID with the exact `data[].id` returned by `/v1/models`. This direct request replaces the experiment's separate Python client.

```sh
curl -fsS --max-time 120 "$PS5LM_URL/v1/chat/completions" \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "/data/PS5LM/models/huihui/Qwen4-35B-A3B-UD-IQ2_XXS-00001-of-00002.gguf",
    "messages": [{"role":"user","content":"Reply with OK."}],
    "max_tokens": 64,
    "stream": false,
    "chat_template_kwargs": {"enable_thinking": false}
  }'
```

Look for the answer in `choices[0].message.content`. For an OpenAI-compatible client, use `$PS5LM_URL/v1` as the base. The [Telegram bridge](../integrations/telegram/README.md) and [benchmark](../benchmarks/README.md) require additional llama.cpp routes and use the server root instead.

## Analyze one image or MP4

Select Qwen3-VL under **Models → On this PS5**, then run from the repository root:

```sh
PS5LM_URL=http://console.home.arpa:8081 bun ps5llm/analyze-image.mjs screenshot.png "What error is visible?"
PS5LM_URL=http://console.home.arpa:8081 bun ps5llm/analyze-image.mjs clip.mp4 "What changes during this clip?"
```

Run the same command from OpenCode's shell with your regular coding model. The script sends one JPEG, PNG, or BMP, or up to four timestamped frames sampled across an MP4, along with one question and a 256-token reply limit. MP4 input needs `ffmpeg` and `ffprobe` on the computer running the script. The model does not receive audio or see events between sampled frames. The script does not send the OpenCode conversation or workspace context.
