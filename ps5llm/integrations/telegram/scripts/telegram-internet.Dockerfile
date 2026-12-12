FROM oven/bun:1
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl tor \
    && rm -rf /var/lib/apt/lists/*
