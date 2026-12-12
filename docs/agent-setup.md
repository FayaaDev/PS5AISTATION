# Using a coding agent with PS5AIStation

Open the repository root in your agent so it can read both `dns/` and `ps5llm/`.
For [OpenCode V2](https://opencode.ai/docs/), run `opencode` there and enter
`/howtorun`. The local TUI plugin reads [Getting started](getting-started.md)
from disk each time. Scroll for DNS, PS5LLM and Telegram; press Escape to close.
It makes no model request and runs no setup commands. If the command is missing,
run `/reload` and check that the checkout includes `.opencode/plugins/howtorun/`.
Other clients can open the guide directly.

For console status, see [PS5Upload MCP](ps5upload-mcp.md). You can test an
already running model over HTTP without PS5Upload. Keep credentials in local
configuration and out of chat, logs and screenshots.

## Prompts to copy

**DNS dry run**

> Read docs/getting-started.md and the instructions in dns/. Check Docker
> availability and validate the Compose configuration without printing resolved
> values. List missing settings by name. Do not start services or change DNS.

**Check a running model**

> Follow docs/ps5upload-mcp.md for my authorized console. Ask me for the target
> if it is unclear. Report engine, console and model status separately. If the
> model is ready, request “Reply with OK.” using the advertised model ID and
> report the reply. Do not upload files, reload the model or change settings.

**Telegram**

> Read the Telegram instructions in docs/getting-started.md. Check that the
> required settings are present without displaying their values. Verify the
> configured model endpoint and show me the command to start the bot and how
> to test it in my own chat. Leave sending messages to me.
