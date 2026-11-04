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


    # Replace the upstream sample screen with an AI Dost chat layout.
    def write_app_file(relative: str, content: str) -> None:
        path = root / relative
        if not path.parent.is_dir():
            raise FileNotFoundError(f"Expected Android resource directory is missing: {path.parent}")
        path.write_text(content.strip() + "\n", encoding="utf-8")

    write_app_file(
        "app/src/main/res/layout/activity_main.xml",
        """<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    xmlns:tools="http://schemas.android.com/tools"
    android:id="@+id/main"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#101218"
    android:fitsSystemWindows="true"
    android:orientation="vertical"
    android:paddingStart="16dp"
    android:paddingEnd="16dp"
    tools:context=".MainActivity">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingTop="12dp"
        android:paddingBottom="14dp">

        <TextView
            android:layout_width="38dp"
            android:layout_height="38dp"
            android:background="@drawable/bg_ai_avatar"
            android:gravity="center"
            android:text="✦"
            android:textColor="#FFFFFF"
            android:textSize="23sp" />

        <LinearLayout
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginStart="12dp"
            android:layout_weight="1"
            android:orientation="vertical">

            <TextView
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="AI Dost"
                android:textColor="#F2F3F7"
                android:textSize="20sp"
                android:textStyle="bold" />

            <TextView
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="PRIVATE  •  RUNS ON YOUR PHONE"
                android:textColor="#A5ADBC"
                android:textSize="10sp"
                android:letterSpacing="0.08" />
        </LinearLayout>

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="32dp"
            android:background="@drawable/bg_offline_badge"
            android:gravity="center"
            android:paddingStart="11dp"
            android:paddingEnd="11dp"
            android:text="● OFFLINE"
            android:textColor="#9BE7B0"
            android:textSize="10sp"
            android:textStyle="bold" />
    </LinearLayout>

    <TextView
        android:id="@+id/gguf"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:background="@drawable/bg_status_card"
        android:ellipsize="end"
        android:maxLines="2"
        android:padding="12dp"
        android:text="Choose a GGUF model to start chatting offline."
        android:textColor="#C4CAD5"
        android:textSize="12sp" />

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="18dp"
        android:layout_marginBottom="6dp"
        android:text="YOUR CONVERSATION"
        android:textColor="#858E9E"
        android:textSize="10sp"
        android:textStyle="bold"
        android:letterSpacing="0.1" />

    <androidx.recyclerview.widget.RecyclerView
        android:id="@+id/messages"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:clipToPadding="false"
        android:fadeScrollbars="false"
        android:paddingTop="8dp"
        android:paddingBottom="12dp"
        android:scrollbars="vertical"
        app:reverseLayout="false"
        tools:listitem="@layout/item_message_assistant" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:layout_marginBottom="10dp"
        android:background="@drawable/bg_composer"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingStart="15dp"
        android:paddingTop="5dp"
        android:paddingEnd="6dp"
        android:paddingBottom="5dp">

        <EditText
            android:id="@+id/user_input"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:background="@android:color/transparent"
            android:enabled="false"
            android:hint="Message AI Dost..."
            android:imeOptions="actionSend"
            android:inputType="textCapSentences|textMultiLine"
            android:maxLines="5"
            android:minHeight="48dp"
            android:paddingTop="10dp"
            android:paddingBottom="10dp"
            android:textColor="#F1F3F7"
            android:textColorHint="#929BAA"
            android:textSize="15sp" />

        <com.google.android.material.floatingactionbutton.FloatingActionButton
            android:id="@+id/fab"
            android:layout_width="48dp"
            android:layout_height="48dp"
            android:contentDescription="Choose model or send message"
            android:src="@drawable/outline_folder_open_24"
            app:backgroundTint="#B8C7F5"
            app:elevation="0dp"
            app:fabSize="mini"
            app:tint="#17223B" />
    </LinearLayout>

    <TextView
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center"
        android:paddingBottom="7dp"
        android:text="AI Dost can make mistakes. Your chats stay on this device."
        android:textColor="#727B8A"
        android:textSize="10sp" />

</LinearLayout>
"""
    )

    write_app_file(
        "app/src/main/res/layout/item_message_assistant.xml",
        """<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_marginEnd="28dp"
    android:layout_marginTop="7dp"
    android:layout_marginBottom="7dp"
    android:gravity="start"
    android:orientation="vertical">

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginBottom="5dp"
        android:text="✦  AI Dost"
        android:textColor="#B8C7F5"
        android:textSize="11sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/msg_content"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:background="@drawable/bg_assistant_message"
        android:lineSpacingExtra="3dp"
        android:maxWidth="320dp"
        android:padding="14dp"
        android:textColor="#EEF0F6"
        android:textSize="15sp" />
</LinearLayout>
"""
    )

    write_app_file(
        "app/src/main/res/layout/item_message_user.xml",
        """<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_marginStart="42dp"
    android:layout_marginTop="7dp"
    android:layout_marginBottom="7dp"
    android:gravity="end">

    <TextView
        android:id="@+id/msg_content"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:background="@drawable/bg_user_message"
        android:lineSpacingExtra="3dp"
        android:maxWidth="320dp"
        android:padding="14dp"
        android:textColor="#F5F7FC"
        android:textSize="15sp" />
</LinearLayout>
"""
    )

    write_app_file(
        "app/src/main/res/drawable/bg_assistant_message.xml",
        """<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#20242D" />
    <corners android:radius="19dp" />
</shape>"""
    )
    write_app_file(
        "app/src/main/res/drawable/bg_user_message.xml",
        """<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#34445F" />
    <corners android:radius="19dp" />
</shape>"""
    )
    write_app_file(
        "app/src/main/res/drawable/bg_composer.xml",
        """<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#20242D" />
    <stroke android:width="1dp" android:color="#343B49" />
    <corners android:radius="28dp" />
</shape>"""
    )
    write_app_file(
        "app/src/main/res/drawable/bg_status_card.xml",
        """<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#1B2029" />
    <stroke android:width="1dp" android:color="#2D3543" />
    <corners android:radius="14dp" />
</shape>"""
    )
    write_app_file(
        "app/src/main/res/drawable/bg_offline_badge.xml",
        """<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#173426" />
    <corners android:radius="16dp" />
</shape>"""
    )
    write_app_file(
        "app/src/main/res/drawable/bg_ai_avatar.xml",
        """<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="oval">
    <gradient android:startColor="#6E82C9" android:endColor="#8C6FC2" android:angle="45" />
</shape>"""
    )

    write_app_file(
        "app/src/main/res/values/themes.xml",
        """<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Base.Theme.AiChatSample" parent="Theme.Material3.DayNight.NoActionBar">
        <item name="android:fontFamily">sans</item>
        <item name="android:windowLightStatusBar">false</item>
        <item name="android:statusBarColor">#101218</item>
        <item name="android:navigationBarColor">#101218</item>
        <item name="android:windowBackground">#101218</item>
        <item name="android:colorAccent">#B8C7F5</item>
    </style>
    <style name="Theme.AiChatSample" parent="Base.Theme.AiChatSample" />
</resources>"""
    )

    # Show a compact model status instead of dumping all GGUF metadata into the UI.
    main_activity = root / "app/src/main/java/com/example/llama/MainActivity.kt"
    kotlin = main_activity.read_text(encoding="utf-8")
    old_status = "isModelReady = true"
    new_status = 'ggufTv.text = "Offline model ready  •  " + modelName\\n                        isModelReady = true'
    if kotlin.count(old_status) != 1:
        raise RuntimeError("Could not safely locate model-ready UI update in MainActivity.kt")
    kotlin = kotlin.replace(old_status, new_status, 1)
    main_activity.write_text(kotlin, encoding="utf-8")

    # Notify RecyclerView when a new user/assistant message pair is added.
    main_activity = root / "app/src/main/java/com/example/llama/MainActivity.kt"
    kotlin = main_activity.read_text(encoding="utf-8")
    add_pair_old = "                messages.add(Message(UUID.randomUUID().toString(), userMsg, true))\n                lastAssistantMsg.clear()\n                messages.add(Message(UUID.randomUUID().toString(), lastAssistantMsg.toString(), false))\n\n                generationJob = lifecycleScope.launch(Dispatchers.Default) {"
    add_pair_new = "                messages.add(Message(UUID.randomUUID().toString(), userMsg, true))\n                lastAssistantMsg.clear()\n                messages.add(Message(UUID.randomUUID().toString(), lastAssistantMsg.toString(), false))\n                messageAdapter.notifyItemRangeInserted(messages.size - 2, 2)\n                messagesRv.scrollToPosition(messages.size - 1)\n\n                generationJob = lifecycleScope.launch(Dispatchers.Default) {"
    if kotlin.count(add_pair_old) != 1:
        raise RuntimeError("Could not safely locate message insertion block in MainActivity.kt")
    kotlin = kotlin.replace(add_pair_old, add_pair_new, 1)
    main_activity.write_text(kotlin, encoding="utf-8")

    # The manifest must not request INTERNET: local inference must remain local.
    manifest = root / "app/src/main/AndroidManifest.xml"
    manifest_text = manifest.read_text(encoding="utf-8")
    if "android.permission.INTERNET" in manifest_text:
        raise RuntimeError("Offline build must not declare INTERNET permission")

    print(f"Prepared AI Dost Android project at: {root}")
    print("ABI: arm64-v8a | context: 1024 | batch: 64 | generation: 128 tokens")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
