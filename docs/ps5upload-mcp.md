# PS5Upload MCP

[PS5Upload](https://github.com/phantomptr/ps5upload) is a separate project by
**phantomptr**. Its engine provides the [MCP server](https://github.com/phantomptr/ps5upload/blob/main/MCP.md).
This repository supplies the OpenCode connection settings. Use an authorized
console already set up for PS5LM.

## Connect and check status

1. Start PS5Upload on the computer running the OpenCode service. For status
   checks, turn off **Agents can change things** under **MCP & API**.
2. Copy [the example](../.opencode/opencode.example.json) to `.opencode/opencode.json`
   or merge its server entry into your existing OpenCode V2 config.
   From the repository root, run `opencode mcp list`. Look for `ps5upload`
   marked connected. Other MCP clients can use Streamable HTTP at
   `http://127.0.0.1:19113/mcp`.
3. Ask the agent:

   > Use PS5Upload to read the engine version and the current status of the
   > console I specify. Pass its address explicitly as `console` where supported.
   > Report the timestamp of the last status check if available. Stop if the
   > target is ambiguous or offline. Make no changes.

A connected MCP server confirms the **engine** is reachable. If it fails,
check that the engine is running on the same host as the client:

```sh
curl -fsS --max-time 5 http://127.0.0.1:19113/api/openapi.json -o /dev/null
```

If HTTP works but MCP fails, check the `/mcp` path and run `/reload` in
OpenCode. If only the console check fails, confirm the selected console and
its status in PS5Upload.

## Verify inference separately

Set `PS5LM_URL` in your shell to the running server's base URL, including the
port (normally `8081`) and no trailing `/v1`. These commands assume a local
endpoint that requires no authentication.

```sh
curl -fsS --max-time 5 "${PS5LM_URL:?Set PS5LM_URL first}/health"
curl -fsS --max-time 5 "$PS5LM_URL/v1/models"
```

Once health reports ready, replace `MODEL_ID` below with the exact `id` from
the model list:

```sh
curl -fsS --max-time 120 "$PS5LM_URL/v1/chat/completions" \
  -H 'Content-Type: application/json' \
  -d '{"model":"MODEL_ID","messages":[{"role":"user","content":"Reply with OK."}],"max_tokens":64,"stream":false}'
```

Check `choices[0].message.content` for the reply. A model listing alone
does not confirm generation. If health fails, check the app's startup status
and the configured host and port before retrying.
