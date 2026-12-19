# Start Huihui 112K on launch

Open **PS5LLM-MoE** and wait for the model to become ready. Once configured, each fresh launch loads **Huihui Qwen4 35B** with a 114,688-token window, an 8 GiB expert cache and `q4_0` KV caches. No transfer tool is needed for daily use.

To stop inference, wait for an idle slot and press **✕** on the running entry under **Models → On this PS5**. The app restarts without a model for that switch. Press **✕** on Huihui to load it again, or close and reopen the app. This is the picker’s expected behavior; the [verified console run](context-window.md) covered automatic startup and a reply, not a controller unload.

## One-time setup

1. Confirm the [streaming-enabled folder title](prerequisites.md) and console. If already running, [record the model and slot](verification.md), wait for idle and close the app. Back up the title’s `eboot.bin` and any `settings.json`, `env.txt`, `app-args.txt` and `model.txt` under `/data/PS5LM/`. These settings can affect multiple titles.
2. Install the [picker build](#build-the-picker) if needed. Use your file transfer method or [PS5Upload](../../docs/ps5upload-mcp.md). Keep the installed folder title’s identity and metadata.
3. Put both [verified GGUF shards](models.md) in `/data/PS5LM/models/huihui/`. Merge [both streaming variables](../profiles/env.txt) into `/data/PS5LM/env.txt`. Move any active `app-args.txt` and stale one-time `model.txt` aside: both take precedence over the launch default.
4. For [Telegram](../integrations/telegram/README.md), preserve the bridge’s allowed origin in `env.txt` before launching. If migrating from a manual profile, copy the value of `--cors-origins` into `LLAMA_ARG_CORS_ORIGINS`. The picker does not read disabled argument files.
5. In **Settings**, set **Model to load** to **Huihui Qwen4 35B** and enable **Load a model at launch**. Alternatively, with the app closed, merge the two keys from [autoload.json](../profiles/autoload.json) into `/data/PS5LM/settings.json`, preserving all other keys. The full path distinguishes Huihui from the original Qwen with the same filename.
6. Close and reopen the title. [Verify](verification.md) health, the full Huihui path, `n_ctx: 114688` and a short reply. The profile listens on port 8081 on all interfaces; use a trusted LAN.

## Build the picker

The [source patch](../huihui-picker.patch) targets the [pinned PS5LM checkout](prerequisites.md). It scans the Huihui folder, checks both shard sizes and uses the [112K arguments](../profiles/huihui-112k.args) instead of the automatic planner for this exact model.

The picker also offers Qwen3-VL 30B Instruct Q4_K_M with a 122K (124,928-token) context and a 4 GiB streaming cache. Place `Qwen3-VL-30B-A3B-Instruct-Q4_K_M.gguf` and its `mmproj-Qwen3-VL-30B-A3B-Instruct-F16.gguf` projector (Unsloth's `mmproj-F16.gguf`, renamed) directly in `/data/PS5LM/models/`. Both files are required for this entry. Select it under **Models → On this PS5**. The saved Huihui launch default stays in place. General cache and context settings do not change either streaming plan.

From a separate copy of the prepared PS5LM build workspace, set `STATION` to this repository’s absolute path. In the upstream [Linux build environment](https://github.com/cobanov/PS5LM/blob/95dc512fc3b469341e8f42e72203ec0df78b08b1/docs/BUILDING.md), run:

```sh
git apply --check "${STATION:?Set STATION first}/ps5llm/huihui-picker.patch"
git apply "$STATION/ps5llm/huihui-picker.patch"
mkdir -p build
c++ -std=c++17 -O1 ps5/app/model_plan_test.cpp ps5/app/model_plan.cpp -o build/model_plan_test
build/model_plan_test
PS5LM_PREBUILT_UI=OFF bash scripts/build-app.sh
```

Use `build/app-ps5/title/<build-title-id>/eboot.bin` for the matching folder build. The build output ID may differ from the installed title ID. Stage the file separately, verify its checksum, then replace only the backed-up executable while the app is closed. Verify the installed checksum before launching.

## Fallback and rollback

For a manual launch on a streaming build, copy [112K](../profiles/huihui-112k.args), [64K](../profiles/huihui-64k.args) or [32K](../profiles/huihui-32k.args) to `/data/PS5LM/app-args.txt`, one argument per line. This overrides the picker, including on restart after **Unload**. Move the temporary override aside after startup to return to auto-load on the next launch.

To undo auto-load, turn off **Load a model at launch**. To revert the update, close the app, restore the saved executable and original configuration, then [verify](verification.md) the previous setup.
