# Load a profile

Start with a [compatible runtime](prerequisites.md). The following console paths refer to the recorded PS5LM layout. Use your existing file transfer method or [PS5Upload](../../docs/ps5upload-mcp.md). Choose the console explicitly and use files accessible to the machine running the upload engine.

1. If a server is running, [record the active model and context](verification.md). Save copies of any `/data/PS5LM/app-args.txt` and `/data/PS5LM/env.txt`. These settings can affect multiple titles.
2. Transfer the [verified pair of shards](models.md) to `/data/PS5LM/models/huihui/`. Check the final sizes and readback before starting the model.
3. Merge the two [environment settings](../profiles/env.txt) into `/data/PS5LM/env.txt` before startup, preserving unrelated entries. Restart the runtime if the environment changed.
4. Copy [huihui-64k.args](../profiles/huihui-64k.args) to `/data/PS5LM/app-args.txt`. Keep one argument per line. The profile listens on all interfaces; use a trusted LAN.
5. Start the streaming-enabled folder title. For a profile-only switch on the running test build, wait for `/slots` to show idle, then write a single hyphen followed by a newline to `/data/PS5LM/unload`. Don't interrupt a queued chat.
6. [Verify health, model ID, context and a reply](verification.md). Once the app consumes the override, move it aside and restore any earlier override. This does not unload the running model. On cold start the app reads whatever file is present then.

**Rollback:** Restore the saved environment and arguments, or use [Huihui 32K](../profiles/huihui-32k.args) for a smaller window. If no override existed, remove only the one you staged. Repeat verification and report the observed configuration.
