#!/usr/bin/env python3
"""Apply the AI Dost low-memory/offline configuration to the pinned llama.cpp Android sample.

The upstream Android sample is fetched at a fixed commit by the GitHub Actions workflow.
This script fails loudly when upstream files drift instead of silently producing a broken APK.
"""
from pathlib import Path
import sys


def replace_once(root: Path, relative: str, old: str, new: str) -> None:
    path = root / relative
    if not path.is_file():
        raise FileNotFoundError(f"Expected upstream file is missing: {path}")
    text = path.read_text(encoding="utf-8")
    count = text.count(old)
    if count != 1:
        raise RuntimeError(
            f"Expected exactly one match in {relative}, found {count}: {old!r}"
        )
    path.write_text(text.replace(old, new, 1), encoding="utf-8")


def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: prepare_android.py <path-to-llama.android>", file=sys.stderr)
        return 2

    root = Path(sys.argv[1]).resolve()
    if not root.is_dir():
        raise NotADirectoryError(root)

    # Use only the 64-bit ARM ABI for the intended Android phone build.
    replace_once(
        root,
        "lib/build.gradle.kts",
        'abiFilters += listOf("arm64-v8a", "x86_64")',
        'abiFilters += listOf("arm64-v8a")',
    )

    # Give the app its own Android package identity.
    replace_once(
        root,
        "app/build.gradle.kts",
        'applicationId = "com.example.llama.aichat"',
        'applicationId = "com.akaswising.aidost"',
    )

    # Brand the launcher label.
    replace_once(
        root,
        "app/src/main/res/values/strings.xml",
        "AI Chat basic sample",
        "AI Dost",
    )

    # Set the assistant role after loading the local model and keep generations short.
    replace_once(
        root,
        "app/src/main/java/com/example/llama/MainActivity.kt",
        "            engine.loadModel(modelFile.path)\n",
        '            engine.loadModel(modelFile.path)\n'
        '            engine.setSystemPrompt("You are AI Dost, a helpful offline assistant. '
        'Answer clearly and safely. Use simple language when the user asks for it. '
        'Do not claim to know facts that are not in the conversation.")\n',
    )
    replace_once(
        root,
        "app/src/main/java/com/example/llama/MainActivity.kt",
        "engine.sendUserPrompt(userMsg)",
        "engine.sendUserPrompt(userMsg, predictLength = 128)",
    )

    # Conservative CPU/RAM defaults for low-memory devices.
    native_file = "lib/src/main/cpp/ai_chat.cpp"
    for old, new in (
        ("constexpr int   N_THREADS_MIN           = 2;", "constexpr int   N_THREADS_MIN           = 1;"),
        ("constexpr int   N_THREADS_MAX           = 4;", "constexpr int   N_THREADS_MAX           = 2;"),
        ("constexpr int   N_THREADS_HEADROOM      = 2;", "constexpr int   N_THREADS_HEADROOM      = 1;"),
        ("constexpr int   DEFAULT_CONTEXT_SIZE    = 8192;", "constexpr int   DEFAULT_CONTEXT_SIZE    = 1024;"),
        ("constexpr int   BATCH_SIZE              = 512;", "constexpr int   BATCH_SIZE              = 64;"),
    ):
        replace_once(root, native_file, old, new)

    print(f"Prepared AI Dost Android project at: {root}")
    print("ABI: arm64-v8a | context: 1024 | batch: 64 | generation: 128 tokens")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
