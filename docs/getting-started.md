# Getting started

Run each section from the repository root in a fresh shell. Choose the service you need. No DNS changes are required to use a PS5LM API by address.

## PS5LLM

Open **PS5LLM-MoE** on the console. With the [standard setup](../ps5llm/docs/setup.md), Huihui Qwen4-35B loads automatically. Wait for the app to show ready. Replace the example hostname with the console address, not the Docker host. Use the server root without `/v1`.

```sh
export PS5LM_URL=http://console.home.arpa:8081
curl -fsS --max-time 5 "$PS5LM_URL/health"
curl -fsS "$PS5LM_URL/v1/models"
curl -fsS "$PS5LM_URL/slots"
```

Expect `{"status":"ok"}`, the [Huihui model ID](../ps5llm/profiles/autoload.json) and `n_ctx: 114688`. Send a [short completion](../ps5llm/docs/api.md) to verify inference.

## Benchmark

With the slot idle, set `PS5LM_MODEL` to the exact ID returned by `/v1/models`.

```sh
bun ps5llm/benchmarks/decode-benchmark.mjs "$PS5LM_MODEL"
```

## Telegram

Follow the [bot guide](../ps5llm/integrations/telegram/README.md) to configure the secret, owner and server URL first. Run one polling instance per token.

```sh
cd ps5llm/integrations/telegram
docker compose build
docker compose up -d telegram-huihui
docker compose ps
docker compose logs --tail 30 telegram-huihui
```

Verify a private reply. To stop the integration, run `docker compose down` in that directory.

## Independent DNS project

```sh
cd dns
sh setup.sh
```

Set `LAN_IP` in `dns/.env` to the Ubuntu host's LAN address, then, from `dns/`:

```sh
sh setup.sh
docker compose up -d --build
docker compose ps
```

Follow the [LAN checks](../dns/README.md) before changing any client settings. Restore client DNS before `docker compose down`.

## Local checks

```sh
bun run checks.mjs
bun test
```

These checks do not contact your console. See [agent setup](agent-setup.md) to delegate the workflow.
