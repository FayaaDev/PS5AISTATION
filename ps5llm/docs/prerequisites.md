# Runtime requirements and provenance

You need a PS5 environment already capable of running a PS5LM build with `--moe-stream`, sufficient internal storage for [both shards](models.md), and a client that can reach port 8081. Use the [upstream site](https://ps5lm.cobanov.dev/) and [build documentation at the recorded revision](https://github.com/cobanov/PS5LM/blob/95dc512fc3b469341e8f42e72203ec0df78b08b1/docs/BUILDING.md) for current requirements and source. Firmware 11.40 is a test observation, not a compatibility range.

The test title was **PS5LLM-MoE** (`PPSA99578`), previously called PS5LM Streaming Test. The older `PPSA99575` installed on that console rejected `--moe-stream`. Check your actual build's flag support. The folder title is distinct from the failed APR package.

| Component | Recorded Git revision |
| --- | --- |
| PS5LM | `95dc512fc3b469341e8f42e72203ec0df78b08b1` |
| llama.cpp | `d2bceda3de6d61429b885f4f012bc983c6dcfd50` |
| ftpsrv | `dc45a4924789eb67905d5934eed3227b16e3dce8` |
| ps5-homebrew-ui | `bf44d80384d5b8f8f4f213cf98d748887211328d` |

The [picker patch](../huihui-picker.patch) adds the Huihui subfolder and its fixed streaming plan to the console library. Upstream includes `0040-moe-stream.patch`, but streaming support alone does not add the picker entry. Follow [setup](setup.md) to enable auto-load.

The test workspace also contained modified llama.cpp and ftpsrv submodules, local packaging tool changes and an extra `0043` resolver logging patch. These revisions identify the base, not a byte-for-byte reconstruction of the binary. Those additional changes and binaries are not distributed here.

Use curl for HTTP checks, Bun for the benchmark, and Docker Compose only for the optional bridge or DNS project. An agent can use [PS5Upload MCP](../../docs/ps5upload-mcp.md); an HTTP client does not require it.
