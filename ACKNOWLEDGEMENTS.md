# Acknowledgements

We built this experiment on [cobanov/PS5LM](https://github.com/cobanov/PS5LM) ([website](https://ps5lm.cobanov.dev/)). [phantomptr/PS5Upload](https://github.com/phantomptr/ps5upload) supplied the MCP connection our coding agent used to manage the experiment.

- [llama.cpp](https://github.com/ggml-org/llama.cpp) provides the inference technology behind the runtime.
- The [Huihui picker patch](ps5llm/huihui-picker.patch) modifies PS5LM and is distributed under [GPL-3.0-or-later](https://www.gnu.org/licenses/gpl-3.0.html).
- [Qwen](https://huggingface.co/Qwen) developed the model family. [Huihui](https://huggingface.co/huihui-ai) published the abliterated [model variant](ps5llm/docs/models.md).
- [Caddy](https://caddyserver.com/) and [dnsmasq](https://thekelleys.org.uk/dnsmasq/doc.html) serve the independent DNS project. The original LAN deployment referenced [poopicker](https://github.com/soniciso1/poopicker).
- The bridge uses the [Telegram Bot API](https://core.telegram.org/bots/api), [Bun](https://bun.sh/) and Docker Compose. Its optional web and document tools have their own service and package terms.

The [MIT license](LICENSE) covers original PS5AIStation material. External runtimes, container images, dependencies and model weights retain their respective licenses. PS5LM's [upstream licensing notes](https://github.com/cobanov/PS5LM/tree/95dc512fc3b469341e8f42e72203ec0df78b08b1) identify GPL-3.0-or-later for PS5LM and MIT for llama.cpp. This repository does not distribute the runtime or weights.
