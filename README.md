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

## Runtime language boundaries

Java owns Android UI, lesson flow, progress and XP. C++ JNI owns Unicode vocabulary search and batch scoring. Rust validates vocabulary, academic records and coding submissions before progress is saved. Coding submissions are statically checked only; code is not executed inside the Android app. A real runner needs an isolated backend sandbox.

See [Native Java/C++/Rust responsibility boundaries](docs/NATIVE_LANGUAGE_BOUNDARIES.md) for the call flows, validation limits and safety boundary.

## Academic Library

The native Academic Library includes board/year/class/medium/subject selectors (Classes 1–12), 15 learning mediums, 36 subject options, built-in official-source links for NCERT/CBSE/CISCE/HBSE/UPMSP/Maharashtra/RBSE and a custom-board registry for additional state or examination boards. Official portals receive an automatic-on-open check after 24 hours and a manual check action; ETag, Last-Modified and a bounded content fingerprint create a possible-update warning, never a silent syllabus replacement.

Licensed selectable-text PDFs can be extracted locally with PdfBox-Android 2.0.27.0, page-tagged, split into bounded chunks, proofread and placed in the teacher/editor review queue. Import requires explicit ownership or written indexing permission. Scanned PDFs require OCR, which is not included. NCERT textbooks are not mirrored or indexed unless written permission allows it.

The Academic Library includes version/year tagging, same-year edition archiving, canonical textbook term checks, teacher-authored micro-lessons and MCQs, page-aware metadata-filtered RAG retrieval, a grounded tutor prompt contract, hint-first Maths micro-steps, teacher-verified subject lessons, language writing checks and local spaced-repetition flashcards. Only latest human-verified passages matching board/year/class/medium/subject are retrievable.

See [Academic Library and RAG architecture](docs/ACADEMIC_LIBRARY_RAG_ARCHITECTURE.md) for the database schema, ingestion workflow, source-monitoring boundary, rights policy and secure server API contract.

Important boundary: the Android APK performs local lexical retrieval and displays a grounded prompt; it does not currently call a connected hosted LLM, run OCR, maintain a cloud database or monitor sources while closed. Local proofreading is heuristic and cannot guarantee zero spelling errors. A teacher/editor approval gate remains mandatory. No provider API key is embedded in the APK.

## Current feature boundary

The native migration provides Home, Analysis, Courses and Profile screens; locally persisted XP, streaks, hearts and learning history; starter course exercises; and a rule-based offline tutor. The offline tutor is not a connected generative-AI model.

This migration does not yet include cloud authentication or sync, parent consent, OCR/handwriting recognition, PDF question understanding, a local LLM, scheduled push notifications, a complete licensed NCERT/state-board content library, or general-purpose on-device Java/C++/Rust code execution. The starter course questions are editable examples, not a complete curriculum.

The former web source and its browser-local IndexedDB data are not copied into this native build. Import/export migration for existing learner data must be implemented before this is used as an upgrade path for existing installs.
