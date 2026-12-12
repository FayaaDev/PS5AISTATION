# Scope: dns/

Keep this portable Compose project independent from the operational Ubuntu
reference. Keep real addresses in `.env` only. Limit local answers to the
exact `ps5.home.arpa` record and serve only the plain HTTP health response.

Offline checks from this directory:

```sh
sh -n setup.sh
docker compose --env-file .env.example config --quiet
```

Do not start services or alter host networking during verification.
