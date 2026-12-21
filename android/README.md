# Conceptify Android application

The Android host/runtime is implemented in Java 17. The learning-rules core is compiled from Rust into an Android shared library, and a C++17 JNI bridge exposes the native operations to Java and the bundled WebView frontend.

## Runtime architecture

- Java: Android Activity, WebView lifecycle, file picker, system insets and JavaScript bridge.
- Rust: XP award rules, heart/life updates, progress clamping and answer comparison.
- C++: JNI boundary between Java and the Rust shared library.
- React/Vite: the existing four-tab UI and browser/PWA build. It remains bundled locally in the APK so the established layout, content and navigation are retained.

## Build prerequisites

- JDK 17
- Android SDK Platform 35
- Android NDK 27.0.12077973
- CMake 3.22.1
- Rust stable and cargo-ndk
- Gradle 8.9

## Build

From the repository root:

```sh
cd vidyadost-web
npm install
npm run build
cd ..

cargo install cargo-ndk --locked
cd native/rust
cargo ndk -t arm64-v8a -t armeabi-v7a -t x86 -t x86_64 -o ../../android/app/src/main/jniLibs build --release
cd ../..

mkdir -p android/app/src/main/assets/www
cp -R vidyadost-web/dist/. android/app/src/main/assets/www/
cd android
gradle :app:lintDebug :app:testDebugUnitTest :app:assembleDebug
```

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. GitHub Actions performs these steps and uploads the APK as the `Conceptify-Android-debug-APK` artifact.

## Native bridge

The bundled web UI receives a `window.ConceptifyNative` bridge with methods for activity points, remaining hearts, progress updates, answer comparison and runtime diagnostics. The same JavaScript helper has browser fallbacks so the web/PWA build keeps working without Android.

## Release notes

The debug APK is signed with the Android debug key and is for device testing, not Play Store publishing. A production release still needs a release signing configuration, backend services, account/authentication infrastructure and AI inference provider configuration. The Android host does not represent these missing services as completed.
