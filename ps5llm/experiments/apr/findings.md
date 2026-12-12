# What happened on firmware 11.40

Two packages shared `PPSA99577`. The observations below come from separate tests. The package excerpts cover only the minimal build; console observations are summaries from the test notes.

## Minimal package: installation succeeded, startup failed

The minimal package contained the PS5LM runtime and no model shards. Its size was 136,728,270 bytes. SHA-256 of the archived package:

```text
e38dac0534e1fbde1ffe6d9e4d7af11a2cd9b32c397dbdf1a7cd6cd25d282c4d
```

- [Package inspection](evidence/PS5LM-APR-Minimal.inspect.json) and [staged title metadata](evidence/param.json) show selected fields from the original records.
- [Offline block verification](evidence/PS5LM-APR-Minimal.verify.txt) reported 2,077 of 2,077 blocks verified and zero bad blocks. Only the final summary is included.
- Installation succeeded. Launch black-screened before any fresh PS5LM startup log appeared. Error History listed `CE-108262-9` under system titles `NPXS40158` and `NPXS40087`. These entries do not identify the cause.

The failure occurred even without bundled weights. This test yielded no inference or APR measurements.

## Earlier package and working comparison

The earlier model-bearing package had served Qwen via `pread` before later launches hung. During the earlier failure, observers saw an empty title sandbox, no persistent APR process, no visible `/app0` mount and no fresh startup log. These observations belong to the earlier package.

The folder title (`PPSA99578`, then named PS5LM Streaming Test) booted and completed a Qwen request. Despite a visible `/app0` mount, both model shards under `/data` logged `falling back to pread`. The resolver reported `resolve_errno=25` for those files. That result does not explain the package launch failure.

## What would establish hardware APR?

Report both `PS5 APR active` in the log and **nonzero `apr_sync` during generation** from the same run. Include the firmware, build, model and sanitized excerpts. A successful install, an accepted launch, a readable `/app0` path or even a completed request alone cannot distinguish hardware APR from software reads.
