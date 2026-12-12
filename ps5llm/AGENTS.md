# PS5LLM operations

- Confirm the target console explicitly. Use [read-only checks](docs/verification.md) first. Stop once the user's question is answered; don't switch profiles just to identify one.
- For setup, read [runtime requirements](docs/prerequisites.md), [models](docs/models.md) and [auto-load](docs/setup.md). The standard is the patched PS5LLM-MoE folder title with Huihui 112K as the launch default. On a configured console, open the app and verify before changing anything. Don't stage `app-args.txt` for normal launches. Use 64K or 32K for manual fallback. Never assume a recorded title ID exists on another console.
- Preserve shared overrides and environment files. Check for an idle slot before changes. Keep identically named model variants in different directories and compare the entire model ID.
- Verify health, model, context and a short completion. A launch response alone proves none of these. Label historical, simulated and observed results separately.
- Before [benchmarking](benchmarks/README.md), account for the Telegram queue. Do not start a long-context trial during interactive use.
- For [APR](experiments/apr/README.md), a path or package install is insufficient. Require `PS5 APR active` and nonzero `apr_sync` during inference. Do not relaunch the failed package as a routine check.
