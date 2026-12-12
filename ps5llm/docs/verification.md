# What counts as a working setup?

From a client on the same network, substitute the console's address:

```sh
export PS5LM_URL=http://console.home.arpa:8081
curl -fsS --max-time 5 "$PS5LM_URL/health"
curl -fsS --max-time 5 "$PS5LM_URL/v1/models"
curl -fsS --max-time 5 "$PS5LM_URL/slots"
```

1. Check for HTTP 200 and `{"status":"ok"}`.
2. Compare `data[].id` with the full `-m` path. A basename can match two different models.
3. Check `n_ctx` on the slot against the [profile](../profiles/README.md). Check `is_processing` before scheduling work.
4. Request a [short reply](api.md). Confirm nonempty assistant content, not merely HTTP success.

Record the firmware, runtime, model, context and prompt size. Inspect fresh `/data/PS5LM/llama.log` entries for the actual streaming mode. A configured context is not a test of memory across the entire window.
