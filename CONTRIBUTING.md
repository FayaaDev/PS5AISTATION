# Contributing to PS5AIStation

Use the bug report, benchmark, or APR investigation form to share a result. If you already have a fix, open a pull request directly. **PRs that explain or fix the [firmware 11.40 launch failure](ps5llm/experiments/apr/README.md) are especially welcome.** You don't need to repeat the failed launch to contribute.

## What makes a result useful?

- **Bug:** Include the revision, firmware, title ID, install type, expected behavior and first observable failure. Quote only the relevant log lines.
- **Benchmark:** Identify the model variant and quantization, profile, effective context, expert and KV caches, and streaming method. Report prompt order, token counts, prefill and decode separately, first and repeat runs, and available memory if measured. Compare like workloads and change one setting at a time.
- **APR:** Separate installation, startup, inference and hardware activity. Follow the [evidence criteria](ps5llm/experiments/apr/findings.md). A negative result is useful.

## Submitting a change

Keep the diff focused. Explain what changed and why, link related issues, and give reviewers the checks you ran with their actual results. Identify anything still untested, especially on hardware. For profile changes, include the previous settings and how to restore them.

Review the diff and any pasted output for secrets, account or device identifiers, addresses, hostnames, personal paths and private prompts. Use sanitized text excerpts only. Keep binaries, packages, model weights, private logs, proprietary files and exploit instructions out of issues and PRs.
