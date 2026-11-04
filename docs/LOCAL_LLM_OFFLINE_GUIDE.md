# Run a Local LLM Completely Offline: Beginner's Guide

**Last checked:** 4 November 2026  
**Platforms:** Windows, macOS, Linux  
**Recommended beginner tools:** Ollama (simple terminal/service workflow) or LM Studio (desktop GUI)

This guide explains how to run an open-weight language model on your own computer. After the model and application have been downloaded, local text generation can run without an internet connection. The initial installation and model download do require internet access.

> **Privacy boundary:** A local model does not need to send prompts to a cloud AI service. This guarantee applies only when you load a model stored on your computer and send requests to the local runtime. Cloud model names, hosted APIs, remote plugins, and other online integrations are not offline.

## 1. Hardware and system check

### 1.1 What the computer needs

There is no single RAM or VRAM minimum for every model. Requirements depend on the model's parameter count, quantization, context length, runtime, and how much work is assigned to the GPU.

Use these practical starting points for text-only, 4-bit-quantized models:

| Intended model size | Practical system RAM | Dedicated GPU memory | Free SSD space to reserve |
| --- | ---: | ---: | ---: |
| 0.5B–1B | 8 GB | Optional; 0–4 GB can work with CPU inference | 5 GB or more |
| 2B–4B | 16 GB | 4–8 GB helps | 10 GB or more |
| 7B–9B | 16–32 GB | 8–12 GB helps substantially | 15 GB or more |
| 12B–14B | 32 GB | 12–16 GB or more helps | 25 GB or more |
| 27B–30B+ | 64 GB+ | 24 GB+ for substantial GPU execution | 50 GB+ |

These are planning estimates, not guarantees or hard product requirements. A model can sometimes run with less RAM by using CPU inference or partial GPU offload, but generation may be slow. Leave memory for the operating system and other applications.

### 1.2 CPU

- A modern 64-bit CPU with 4 or more cores is a sensible starting point.
- On x86-64 Windows/Linux, AVX2 support is useful and is required by LM Studio on x64 Windows.
- Apple Silicon Macs use unified memory and can run supported local models without a separate NVIDIA GPU.
- A dedicated GPU is optional. CPU-only inference works for small models, but is usually slower.

### 1.3 RAM versus VRAM

- **RAM** is the computer's system memory.
- **VRAM** is memory dedicated to a graphics card.
- Apple Silicon uses unified memory shared by the CPU and GPU.
- A model may run partly in RAM and partly in VRAM. Having a GPU does not mean the whole model automatically fits on it.

LM Studio's published recommendations are 16 GB or more RAM on Windows, at least 4 GB dedicated VRAM on Windows, and 16 GB or more RAM on Apple Silicon macOS. It currently lists macOS 14 or newer and Apple Silicon M-series for Mac; Intel Macs are not supported. On Linux, LM Studio supports x64 and ARM64, with Ubuntu 20.04 or newer listed in its requirements. Check the vendor page before installing because supported hardware can change.

### 1.4 Storage

- Use an SSD where possible. Loading model files from a slow hard drive can make startup sluggish.
- Keep at least 5–10 GB free for an initial small model and the runtime; reserve more for multiple models.
- Model downloads are large. A 4-bit model file can still occupy several gigabytes.
- The downloaded model file is not the whole runtime memory requirement. Inference also needs memory for the context/KV cache, temporary buffers, and the operating system.

### 1.5 Check your computer before downloading

**Windows**
1. Press `Ctrl + Shift + Esc` to open Task Manager.
2. Select **Performance**.
3. Record CPU model, Memory, and GPU name and Dedicated GPU memory.
4. Open Settings → System → About to check Windows version and system type.

**macOS**
1. Open Apple menu → **About This Mac**.
2. Record chip, memory, and macOS version.
3. Check free disk space under System Settings → General → Storage.

**Linux**
Run these commands in a terminal:

```bash
lscpu
free -h
df -h
```

For an NVIDIA GPU, also try:

```bash
nvidia-smi
```

If `nvidia-smi` is not installed or no NVIDIA GPU is present, the command may fail. That does not prevent CPU-only inference.

## 2. Software tools

### 2.1 Ollama versus LM Studio

| Area | Ollama | LM Studio |
| --- | --- | --- |
| Main experience | Command line and background service; desktop app also available | Desktop graphical interface plus CLI |
| Model download | Pull a model by name | Discover/search and download supported model files |
| First chat | `ollama run model-name` | Load a downloaded model in the Chat tab |
| Local API | Usually `http://localhost:11434` | Usually `http://localhost:1234` |
| Best fit | Developers, scripts, and a simple local model service | Beginners who prefer browsing models and adjusting load settings visually |
| Offline use | Yes, after the model is downloaded | Yes, after the model is downloaded |

**Which should a beginner use?**

- Choose **Ollama** if you are comfortable copying a few terminal commands or want a local AI backend for another application.
- Choose **LM Studio** if you prefer a graphical model browser, a load button, and a chat window.
- You do not need to install both. Start with one, get a small model working, and only add the other if you have a reason.

### 2.2 Install Ollama

Download the installer from the official [Ollama download page](https://ollama.com/download).

**Windows**
1. Download the Windows installer from the official page.
2. Run the installer and finish setup.
3. Open PowerShell or Windows Terminal.
4. Verify the command is available:

```powershell
ollama --version
```

The official PowerShell installation command is also documented as:

```powershell
irm https://ollama.com/install.ps1 | iex
```

Use the official installer if you do not want to run an installation script in PowerShell.

**macOS**
1. Download the macOS package from [ollama.com/download](https://ollama.com/download).
2. Open the downloaded installer and move/install Ollama as instructed.
3. Start Ollama.
4. Open Terminal and run:

```bash
ollama --version
```

**Linux**
1. Open a terminal.
2. Run the official install command:

```bash
curl -fsSL https://ollama.com/install.sh | sh
```

3. Verify:

```bash
ollama --version
```

If the command cannot connect to the local Ollama service, start it with `ollama serve` in a terminal. On installations managed by systemd, check the service status with `systemctl status ollama`.

### 2.3 Install LM Studio

1. Open the official [LM Studio download page](https://lmstudio.ai/download).
2. Choose the installer for Windows, macOS, or Linux.
3. Install and launch the application.
4. On Linux, follow the instructions for the downloaded AppImage or package.
5. Open the app and use **Discover** to find and download a model.

LM Studio's model browser can search by model name or Hugging Face model identifier. When several quantizations are listed, a Q4 (4-bit) option is a common starting choice for a computer with limited memory. Higher-bit versions generally use more storage and memory.

## 3. Choose a model that fits your computer

A model's parameter count is one factor, not a complete performance rating. A smaller model is easier to run but can be less capable. The file sizes below are approximate catalog sizes and can vary with the exact tag or quantization.

| Computer | Suggested first model | Approximate download size | Why start here |
| --- | --- | ---: | --- |
| 8 GB RAM, integrated graphics | `qwen3.5:0.8b` | 1.2–1.3 GB | Very small entry-level model |
| 8 GB RAM, integrated graphics | `llama3.2:1b` | About 1.3 GB | Small Llama option |
| 16 GB RAM | `qwen3.5:2b` | 2.7–3.1 GB | Still fairly compact |
| 16 GB RAM | `llama3.2:3b` | About 2.0 GB | Small Llama chat model |
| 16 GB RAM | `phi4-mini:3.8b` | About 2.5 GB | Compact model focused on reasoning and math |
| 32 GB RAM | `mistral` | About 4.4 GB | Classic 7B model |
| 32 GB RAM | `qwen3.5:9b` | About 6.6–7.6 GB | Larger general-purpose option |
| 64 GB RAM | `qwen3.5:27b` | About 17–20 GB | Advanced option; check actual memory fit first |

The catalog sizes are model-file sizes, not the amount of free RAM that must be available. Context length can increase memory use significantly. On a lower-memory computer, begin with a short context and a 1B–3B model.

**A note about Llama and Mistral**
- Llama 3.2 has small 1B and 3B text models. These are easier starting points than larger Llama versions.
- The classic Ollama Mistral model is a 7B model, with the default download listed at about 4.4 GB. A machine with 16–32 GB system RAM is a more sensible target than a computer with only 8 GB.
- The model's license is separate from the runtime. Read the individual model license and use conditions before redistributing weights or building a product around them.

## 4. Step-by-step: download and run a model with Ollama

The steps below use `qwen3.5:0.8b` as a small example. You can replace it with another model tag from the table.

### Step 1: Download the model

Open PowerShell, Terminal, or your Linux terminal and run:

```bash
ollama pull qwen3.5:0.8b
```

Wait until the download completes. This step needs internet access.

### Step 2: Start a chat

```bash
ollama run qwen3.5:0.8b
```

At the chat prompt, type:

```text
Explain what a local language model is in three simple sentences.
```

The model should generate a response. Type `/bye` to exit the Ollama chat.

### Step 3: Check which models are stored locally

```bash
ollama list
```

The model you downloaded should appear in the list.

### Step 4: Check that the model is loaded locally

While a model is running, open another terminal window and run:

```bash
ollama ps
```

This lists active model processes and the processor allocation. Use it to see whether execution is on CPU, GPU, or split across them.

### Step 5: Test the local API (optional)

Ollama exposes a local API at `http://localhost:11434`. The following request is sent to your own computer, not to a hosted chat API:

```bash
curl http://localhost:11434/api/chat -d '{
  "model": "qwen3.5:0.8b",
  "messages": [
    {
      "role": "user",
      "content": "Reply with exactly: LOCAL TEST OK"
    }
  ],
  "stream": false
}'
```

The response should be JSON containing the model's reply. On Windows PowerShell, if `curl` behaves as a PowerShell alias, use `curl.exe` or test from Windows Terminal.

## 5. Step-by-step: use LM Studio

1. Install and open LM Studio.
2. Open **Discover**.
3. Search for a small model such as Qwen, Llama 3.2, or Phi.
4. Choose a model file that fits your computer. Start with Q4 quantization if you are unsure.
5. Download the model and wait for completion.
6. Open **Chat** and open the model loader.
7. Select your downloaded model and load it into memory.
8. Send a test prompt in the chat window.
9. If the model fails to load, reduce the context length or select a smaller quantization/model.

LM Studio's local model server can be started from the Developer page or the CLI:

```bash
lms server start
```

Its default local server address is `http://localhost:1234`. Do not confuse this local server with a remote/cloud provider.

## 6. Verify that it is genuinely offline

A successful chat while Wi-Fi is on does not prove offline operation. Run this test only after installation and model download have completed.

1. Download the model and run it successfully once while connected to the internet.
2. Check that it appears in `ollama list` (or is present in LM Studio's My Models).
3. Close any chat or integration that is configured to use a cloud provider.
4. Turn off Wi-Fi and disconnect Ethernet.
5. Run the same already-downloaded model again.

For Ollama:

```bash
ollama run qwen3.5:0.8b
```

For LM Studio, open the already-downloaded model and send a new message in Chat.

If the model answers with the network disconnected, local inference is working. A new model cannot be pulled while fully offline. Model search, downloads, updates, and cloud integrations may still need the internet.

**Important checks**
- Use a local model name such as `qwen3.5:0.8b`, not a name ending in `:cloud`.
- Do not use a hosted API key or remote AI endpoint in the test.
- The local API hostname must be `localhost` or `127.0.0.1`, not a public host.
- The installer and model files must already be present on the computer.

## 7. Troubleshooting

| Problem | Likely cause | What to try |
| --- | --- | --- |
| Out of memory / model fails to load | Model weights plus context and runtime buffers exceed available memory | Choose a smaller model, use Q4 quantization, reduce context length, close other applications, and avoid loading multiple models |
| Generation is very slow | CPU-only execution, model too large, insufficient memory, or GPU not being used | Try a smaller model, check `ollama ps`, update supported GPU drivers, and use an SSD |
| GPU memory error | The model or context does not fit in VRAM | Reduce context, use partial GPU offload, or run more layers on CPU |
| Ollama cannot connect to service | Ollama background service is not running | Start Ollama; on Linux try `ollama serve` or inspect `systemctl status ollama` |
| Model download fails | Network interruption, low disk space, proxy/firewall, or incomplete download | Check free storage and connectivity, retry `ollama pull model-name`, and use the official installer/catalog |
| Model works online but not offline | The model was not fully downloaded or the request is routed to a cloud model/API | Reconnect, finish the local model download, then repeat the offline test with a local model tag |
| Responses stop too early | Output-token limit is too low | Increase the generation limit gradually while watching memory usage |
| Computer becomes unresponsive | Model/context too large for the available memory | Stop generation, unload the model, close other applications, and restart with a smaller model |

### Safe tuning order for low-memory computers

1. Try a smaller model first.
2. Reduce context length (for example, use 2K or 4K rather than a very large context).
3. Choose a Q4 quantization.
4. Close other memory-heavy applications.
5. Use CPU/GPU offload controls only after confirming the model's memory needs.

Do not assume that a model's advertised maximum context length is a sensible setting for your PC. Larger context generally means more memory use.

## 8. Final checklist

- [ ] The computer has enough RAM and free storage for the chosen model.
- [ ] Ollama or LM Studio is installed from its official website.
- [ ] The selected model is downloaded completely.
- [ ] A test prompt produces a response.
- [ ] The model appears in the local model list.
- [ ] Wi-Fi/Ethernet are disabled and a second test prompt still works.
- [ ] The application is using a local model, not a cloud model or remote API.

## Official references

Check these pages again before installation because download links, supported hardware, model tags, and versions can change.

- [Ollama downloads and platform install instructions](https://ollama.com/download)
- [Ollama quickstart](https://docs.ollama.com/quickstart)
- [Ollama GPU support](https://docs.ollama.com/gpu)
- [Ollama model library: Qwen 3.5](https://ollama.com/library/qwen3.5)
- [Ollama model library: Llama 3.2](https://ollama.com/library/llama3.2)
- [Ollama model library: Phi-4 Mini](https://ollama.com/library/phi4-mini)
- [Ollama model library: Mistral](https://ollama.com/library/mistral)
- [LM Studio system requirements](https://lmstudio.ai/docs/app/system-requirements)
- [LM Studio offline operation](https://lmstudio.ai/docs/app/offline)
- [LM Studio getting started](https://lmstudio.ai/docs/app/basics)
- [LM Studio model downloads and quantization](https://lmstudio.ai/docs/app/basics/download-model)
- [LM Studio CLI](https://lmstudio.ai/docs/cli)

---

This document is an educational setup guide. It does not claim that every listed model will run smoothly on every computer in a given RAM category.
