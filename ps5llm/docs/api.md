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
