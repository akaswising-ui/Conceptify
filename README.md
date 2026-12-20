# Conceptify Native

Conceptify is migrating to a native Android implementation. Android UI and application logic are Java, the learning calculation library is Rust, and the Android native boundary is C++/JNI.

## Architecture

- android/app/src/main/java/com/conceptify/learning: native Android screens, navigation and local progress storage.
- android/app/src/main/cpp: C++ JNI bridge.
- native/conceptify-core: Rust learning rules and numeric scoring library.
- android/app/src/main/res: Android resources and theme.

The native APK does not use a WebView and does not load a React application. The former web implementation is removed from this branch; its Git history remains on main.

## Build

Requirements: JDK 17, Android SDK Platform 35, Android NDK 27.2.12479018, CMake 3.22.1, Gradle 8.9, Rust stable and cargo-ndk.

    cargo test --manifest-path native/conceptify-core/Cargo.toml
    cargo install cargo-ndk --locked
    cargo ndk -t arm64-v8a -t armeabi-v7a -t x86_64 -o android/app/src/main/jniLibs build --release --manifest-path native/conceptify-core/Cargo.toml
    cd android
    gradle --no-daemon :app:lintDebug :app:testDebugUnitTest :app:assembleDebug

The debug APK is created at android/app/build/outputs/apk/debug/app-debug.apk. GitHub Actions uploads it as the Conceptify-Native-debug-APK artifact.

## Academic Library

The native Academic Library includes board/year/class/medium/subject selectors, official-source links for NCERT, CBSE, CISCE, HBSE, UPMSP, Maharashtra and RBSE, local PDF reference registration, teacher-authored micro-lessons, version archives, human-review gates, metadata-filtered retrieval, hint-first Maths steps, subject learning flows and local spaced-repetition flashcards.

See [Academic Library and RAG architecture](docs/ACADEMIC_LIBRARY_RAG_ARCHITECTURE.md) for the database schema, ingestion workflow, security boundary and server API contract.

The current APK does not host or redistribute NCERT textbooks. A selected PDF is stored as a local document reference only; text extraction/OCR is not active. RAG retrieval can display only locally registered, proofread and human-approved teacher-authored text. The secure server-side LLM, cloud curriculum database, automatic official-source monitoring and vector search remain deployment work; no provider API key is embedded in the Android app.

## Current feature boundary

The native migration provides Home, Analysis, Courses and Profile screens; locally persisted XP, streaks, hearts and learning history; starter course exercises; and a rule-based offline tutor. The offline tutor is not a connected generative-AI model.

This migration does not yet include cloud authentication or sync, parent consent, OCR/handwriting recognition, PDF question understanding, a local LLM, scheduled push notifications, a complete licensed NCERT/state-board content library, or general-purpose on-device Java/C++/Rust code execution. The starter course questions are editable examples, not a complete curriculum.

The former web source and its browser-local IndexedDB data are not copied into this native build. Import/export migration for existing learner data must be implemented before this is used as an upgrade path for existing installs.
