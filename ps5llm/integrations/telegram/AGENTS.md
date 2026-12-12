# Telegram integration

Run from this directory:

```sh
bun test scripts/telegram-huihui.test.mjs
docker compose --env-file .env.example config --quiet
```

Keep credentials out of source, fixtures, logs and `scripts/` (the build context). Use `.env.example` for offline validation. Live `--check` contacts Telegram and the model; `--identify` reads pending updates. Do not start a second poller.

Preserve owner-only private chat, URL validation, the offline worker boundary and the restriction on network tools after workspace use. Keep skills self-contained and credential-free. Update [README.md](README.md) and `.env.example` alongside configuration changes.
