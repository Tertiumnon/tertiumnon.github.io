# Intel Arc B60 Local LLM Cookbook

Running local LLMs and image generation on a 24 GB Intel Arc B60 with Llama.cpp, Strata, OpenVINO, and ComfyUI.

Run local models on a 24 GB Intel Arc B60. Llama.cpp, Strata, and OpenVINO use
port `8080` on the local network, with one service active at a time.

## Use a model

1. Follow the [server setup](https://github.com/Tertiumnon/intel-arc-b60-local-llm-cookbook/blob/HEAD/content/setup.md) and the
   [one-time SSH setup](https://github.com/Tertiumnon/intel-arc-b60-local-llm-cookbook/blob/HEAD/scripts/README.md).
2. Copy `.env.example` to `.env` and set `AI_SSH_HOST` to your SSH alias.
3. From the repository root, run:

```bash
bun install
bun run switch:coding               # choose model, approach and context
```

The menu includes llama.cpp, Strata and the unmeasured Xenithium engine;
llama settings are in [scripts/model--switch/presets.json](https://github.com/Tertiumnon/intel-arc-b60-local-llm-cookbook/blob/HEAD/scripts/model--switch/presets.json). The
command downloads a missing model, switches services, checks health and one
short reply, then updates the VS Code provider for that service.

For timing tests and saved results, run `bun run test:model:speed`. Results go under
`test-results/`, with a summary in `test-results/test-results.md`. Run
`bun run list` to see the model served by the API.

## Generate images

Fantasy art (goblins, elves, dragons) runs through ComfyUI on Intel XPU, one service at a time
like the language models. Setup and models are in [Image generation](https://github.com/Tertiumnon/intel-arc-b60-local-llm-cookbook/blob/HEAD/content/image_generation/INSTALL.md).

```bash
bun run image:download:qwen         # Qwen-Image 2.1 Turbo files to the server
bun run image:start                 # stops the language model, starts ComfyUI
bun run image "a goblin merchant in a lantern-lit cave market"
bun run image:test                  # timed run of eight fantasy prompts
```

Image generation is not yet tested end to end on the server.

Other scripts:
- `bun run test:model:quality` runs JS/TS and commit-message tasks with automatic checks.
- `bun run pi` points the Pi coding agent at the served model.
- `bun run delete` lists or removes model files on the server (dry run by default).

## Guides

- [Models and fit](https://github.com/Tertiumnon/intel-arc-b60-local-llm-cookbook/blob/HEAD/content/models.md)
- [Server setup and daily use](https://github.com/Tertiumnon/intel-arc-b60-local-llm-cookbook/blob/HEAD/content/setup.md)
- [VS Code and other clients](https://github.com/Tertiumnon/intel-arc-b60-local-llm-cookbook/blob/HEAD/content/clients.md)
- By task, each with INSTALL, TEST and USAGE:
  [text generation](https://github.com/Tertiumnon/intel-arc-b60-local-llm-cookbook/blob/HEAD/content/text_generation/INSTALL.md),
  [code generation](https://github.com/Tertiumnon/intel-arc-b60-local-llm-cookbook/blob/HEAD/content/code_generation/INSTALL.md),
  [image generation](https://github.com/Tertiumnon/intel-arc-b60-local-llm-cookbook/blob/HEAD/content/image_generation/INSTALL.md),
  [3D generation](https://github.com/Tertiumnon/intel-arc-b60-local-llm-cookbook/blob/HEAD/content/3d_generation/INSTALL.md),
  [text to speech](https://github.com/Tertiumnon/intel-arc-b60-local-llm-cookbook/blob/HEAD/content/text_to_speech/INSTALL.md)
- [Scripts](https://github.com/Tertiumnon/intel-arc-b60-local-llm-cookbook/blob/HEAD/scripts/README.md)
- [Recommendations](https://github.com/Tertiumnon/intel-arc-b60-local-llm-cookbook/blob/HEAD/content/recommendations.md)
- [Results](https://github.com/Tertiumnon/intel-arc-b60-local-llm-cookbook/blob/HEAD/content/results.md)

## Support

If this project is useful to you, you can support its development on [Ko-fi](https://ko-fi.com/tertiumnon).
