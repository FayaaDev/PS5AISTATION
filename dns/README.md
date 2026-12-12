# LAN health check

The operational Ubuntu deployment is the reference. This independent, portable
subset provides one DNS record and one HTTP health check. It needs no files,
credentials or running services from the reference host.

## Setup

Use a Docker Engine host with Compose v2 or newer on a trusted LAN. Reserve a
stable IPv4 address for the host. It must have TCP and UDP 53 and TCP 80 free
on that address. Restrict access to LAN clients; do not forward these ports
from the internet.

From `dns/`, run `sh setup.sh`. It creates `.env` if absent and checks Compose
syntax without starting anything. Replace the example `LAN_IP` in `.env` with
the host's LAN IPv4. Run `sh setup.sh` again to check the edited configuration.
The syntax check does not check address ownership or port availability.

When ready, run `docker compose up -d --build`. The first build needs internet
access for the images and Alpine package.

## Check from a LAN client

Set `LAN_IP` in the client shell to the same address, then run:

```sh
dig @"$LAN_IP" ps5.home.arpa A +short
dig @"$LAN_IP" ps5.home.arpa A +tcp +short
curl --resolve "ps5.home.arpa:80:$LAN_IP" http://ps5.home.arpa/
```

Expect the host address twice, then `OK`. The curl command tests HTTP
independently of DNS. To test both together, set the client's DNS server to
the host address and open `http://ps5.home.arpa/`.

Only the exact name gets an A record. Queries outside `ps5.home.arpa` use
Docker's default resolver. Keep the host's own upstream DNS independent of
this stack to avoid a forwarding loop.

Restore the client's previous DNS setting before running `docker compose down`.
