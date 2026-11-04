# AI Dost for Android

AI Dost is being built as an Android-first offline chat app.

## Documentation

- [Complete local/offline LLM setup guide](docs/LOCAL_LLM_OFFLINE_GUIDE.md): hardware planning, Ollama vs. LM Studio, Windows/macOS/Linux installation, model selection, offline verification, and troubleshooting.

## Current milestone: offline MVP

The APK build uses the Android inference sample maintained in the
[llama.cpp project](https://github.com/ggml-org/llama.cpp), pinned to commit
`bee23322f1baa3d2dd16b8339bed6aff4a8eb663`. The build workflow applies the AI Dost
package name and conservative low-memory settings, then compiles a debug APK.

Current MVP features:
- Import a local `.gguf` model using Android's file picker.
- Run inference on the phone with llama.cpp. Model prompts are processed locally.
- Chat screen with streaming assistant output.
- Arm64 Android build; no model is bundled in the APK.

## Device and model notes

The first build targets Android 13 or newer and the `arm64-v8a` ABI. It uses a
1024-token context, a 64-token batch, and limits responses to 128 generated tokens
as conservative starting settings for a phone with limited RAM. These settings do
not guarantee that every model will fit: the actual model, quantization, Android
background apps, and available memory all matter. Start with a very small,
quantized GGUF model and close other apps before loading it.

The APK does not contain an AI model. The user must import a compatible GGUF file.
Model files can be hundreds of megabytes, so ensure sufficient free storage.

## Build

A push to `feature/ai-dost-offline-mvp` or `main` starts
[`.github/workflows/build-ai-dost.yml`](.github/workflows/build-ai-dost.yml).
The workflow fetches the pinned llama.cpp source, prepares the Android sample, and
builds `app-debug.apk`. Download the `AI-Dost-Android-debug` artifact from the
completed GitHub Actions run.

You can also start the workflow manually from the repository's **Actions** tab.

## Not implemented in this milestone

Online AI providers/API-key setup, persistent chat history, SQLite memory,
voice input/output, and model download management are not included yet. This
milestone is the offline inference foundation, not the finished feature set.

## Upstream attribution

The inference engine and Android sample come from
[ggml-org/llama.cpp](https://github.com/ggml-org/llama.cpp). See the upstream
repository for its license and third-party notices.
