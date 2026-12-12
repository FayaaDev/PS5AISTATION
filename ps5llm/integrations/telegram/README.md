# Telegram bridge for PS5LM

Run these commands here with Docker Compose v2 or later. Use one polling instance per bot. The bridge needs a tool-capable model and the PS5LM endpoints `/slots`, `/apply-template`, `/tokenize`, `/v1/models` and `/v1/chat/completions`.

```sh
cp .env.example .env
mkdir -p -m 700 secrets
touch secrets/telegram-token
chmod 600 secrets/telegram-token
```

Put only the BotFather token on one line in `secrets/telegram-token`. To use another location, set `TELEGRAM_TOKEN_FILE` to a file path outside `scripts/` (the Docker build context). Compose mounts it at `/run/secrets/telegram-token` in the bot alone.

Set `PS5LM_URL` in `.env` to the server root reachable from the bot container. Replace `host.docker.internal` with the console's address for a separate PS5. Set `PS5LM_MODEL` to the exact `data[].id` from `GET /v1/models`, including the full path if returned.

For a remote bridge, add the exact scheme, hostname and port used by the container to `/data/PS5LM/env.txt` on the console. For example, if `PS5LM_URL=http://console.home.arpa:8081`, add:

```text
LLAMA_ARG_CORS_ORIGINS=http://console.home.arpa:8081
```

Preserve the streaming variables and any other required origins (comma-separated). Restart PS5LLM-MoE once after editing. A working LAN check can still mean HTTP 403 for the bot if it uses a different address.

```sh
docker compose build
docker compose run --rm --no-deps telegram-huihui --check
```

`--check` authenticates, reports webhook status, checks the model and context, and requests a short reply. Polling and identification require an inactive webhook. The bridge never changes webhook settings. Send the bot a private message, then run:

```sh
docker compose run --rm --no-deps telegram-huihui --identify
```

Set `TELEGRAM_OWNER_ID` to **your** numeric sender ID in `.env`. Only that sender's private chat can use the bridge.

```sh
docker compose up -d telegram-huihui
docker compose logs -f telegram-huihui
```

Leave the bridge running. It keeps polling while the console is offline and can answer new messages as soon as the model is ready. To test from the running container without starting another poller, run `docker compose exec telegram-huihui bun /app/telegram-huihui.mjs --check`, then send a private message. Use `docker compose down` only to stop the bridge.

## Usage and data lifetime

- `/start` shows help. `/clear` and `/reset` discard in-memory history and report the loaded model and context. Restarting the bot also clears history. Each reply uses the live slot size, dropping oldest turns to reserve 1,024 tokens.
- Request a search (Exa receives the query), page summary or download up to 19 MB. One search and one follow-up fetch can use links from the current request or search results. Public pages use public IPv4; v3 onion links use the internal Tor service.
- Attach or reply to a file up to 12 MB: text, code, selectable PDF, office documents or screenshots (English/Arabic OCR). Quotes and forwards are treated as source material. File contents used for inference go to the configured model.
- Ask for a Python script, a test run and the output file. The networkless workspace has Bash, Git, Python, a 25-second command timeout and 128 MB temporary storage. Up to eight tool steps are available. After workspace access, network tools are disabled for that turn. Workspace files survive chat resets but disappear when the workspace stops.
- Ask to use `python-workflow`. Skills are mounted read-only from `scripts/skills/<name>/SKILL.md`.

For offline verification see [AGENTS.md](AGENTS.md).
