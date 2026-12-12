# Hardware APR experiment

**Open failure on PS5 firmware 11.40.** The minimal PPR package (`PPSA99577`) passed offline block verification and installed, but launch produced a black screen before PS5LM wrote a startup log. Hardware APR remains unverified.

Use the working folder title **PS5LLM-MoE** (`PPSA99578`) as the comparison. It serves inference using software `pread` for expert cache misses. Do not repeat the failed package launch as a routine check.

Read the [findings and sanitized evidence](findings.md) before comparing builds. **Pull requests are welcome** for a startup fix, a better explanation supported by evidence, or a verified hardware result. See [Contributing](../../../CONTRIBUTING.md) for what to include.
