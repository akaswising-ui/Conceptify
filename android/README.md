# Conceptify Android module

This module is a native Android application. UI and app logic use Java 17; C++ provides the JNI bridge; Rust supplies the native learning core.

Build from the repository root by compiling the Rust library for Android ABIs with cargo-ndk, then run Gradle from this directory:

    cargo ndk -t arm64-v8a -t armeabi-v7a -t x86_64 -o android/app/src/main/jniLibs build --release --manifest-path native/conceptify-core/Cargo.toml
    cd android
    gradle :app:lintDebug :app:testDebugUnitTest :app:assembleDebug

The resulting debug APK is app/build/outputs/apk/debug/app-debug.apk. GitHub Actions publishes the build as a workflow artifact.
