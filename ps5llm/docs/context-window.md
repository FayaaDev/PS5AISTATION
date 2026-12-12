# The 112K run

`-c 114688` sets the combined input and output budget. System instructions, tools and conversation history all count. The bridge reads the active slot before each reply and reserves 1,024 tokens for output.

| Observation | What it establishes |
| --- | --- |
| 65,536-token slot and short Python reply | Baseline startup and inference |
| Fresh launch with auto-load on, 114,688-token slot, 27-token prompt and `OK.` reply | The patched folder title started Huihui and served a request on firmware 11.40 without `app-args.txt` |
| 114,688-token slot, 630 MiB KV buffer, 0.96 GiB free in the app pool | Larger profile loaded on the test console |
| 1,220 input tokens, 243 generated, `truncated = 0` | Telegram received an untruncated short completion |
| 107,119-token input canceled before decode | No full-window result |

For a recall experiment, reserve the single slot, use a known fact at a recorded position in a synthetic prompt and score the reply against that fact. Record actual token counts, time to first token, truncation and free memory. Don't treat startup alone as a successful recall test.
