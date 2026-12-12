#!/bin/sh
set -eu
cd "$(dirname "$0")"

if [ ! -e .env ]; then
    cp .env.example .env
    echo 'Set LAN_IP in .env to this host’s stable LAN IPv4 before starting.'
fi
docker compose config --quiet
