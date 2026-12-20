# Conceptify Native Android build

## Native stack

- Java 17: Android UI, navigation, screens and local progress storage.
- C++17: JNI bridge between Java and the native learning library.
- Rust stable: deterministic progress, accuracy, XP, duration and source-structure calculations.

The native Android app no longer embeds the Vite/React bundle or starts a WebView.

## Local build

Install JDK 17, Android SDK Platform 35, Android NDK 27.2.12479018, CMake 3.22.1, Gradle 8.9, Rust stable and cargo-ndk.

From the repository root:

    cargo test --manifest-path native/conceptify-core/Cargo.toml
    cargo install cargo-ndk --locked
    cargo ndk -t arm64-v8a -t armeabi-v7a -t x86_64 -o android/app/src/main/jniLibs build --release --manifest-path native/conceptify-core/Cargo.toml
    cd android
    gradle --no-daemon :app:lintDebug :app:testDebugUnitTest :app:assembleDebug

APK output: android/app/build/outputs/apk/debug/app-debug.apk.

## GitHub Actions

Open Actions, choose Conceptify Native Android, select a successful run, then download the Conceptify-Native-debug-APK artifact. The workflow builds the Rust library for arm64-v8a, armeabi-v7a and x86_64; builds the C++ JNI library; runs Android lint and JVM unit tests; assembles the debug APK; and verifies the APK package signature.

A debug APK is for testing and sideloading, not a Play Store release. A Play Store release requires a private signing key and release-signing configuration stored as repository secrets.

## Release limitations

The GitHub Actions build must pass and the APK must be installed and manually tested on physical devices. This change does not claim a successful physical-device test. Authentication, server-backed sync, a hosted AI tutor, offline LLM inference, OCR and a verified full textbook corpus are not included in this native migration.
