# Where the work happens

```text
Phone ─ Telegram ─ Docker bridge ─ HTTP ─ PS5LM on PS5 ─ internal SSD
                                             ↑
                      API client / benchmark ┘

Coding agent ─ PS5Upload MCP ─ console files and logs

Independent LAN project: DNS client ─ dnsmasq; HTTP client ─ Caddy
```

The bridge sends the current request and recent chat history to the PS5 and returns generated text to Telegram. The bridge checks the active slot before each reply so it can trim older turns and reserve space for the answer. A bridge restart clears in-memory history. Telegram messages pass through Telegram; optional web tools also contact external services.

The console runs the model and keeps its weights on its own SSD. The bridge, benchmark and direct API client share one inference slot. A long prompt can delay all three. A coding agent can use [MCP](ps5upload-mcp.md) for console management, but chat does not travel through MCP.

Use the console address for `PS5LM_URL` and the DNS host address for `LAN_IP`. Reaching the console by IP requires neither the DNS project nor Telegram.
