# Conceptify Android APK build

The Android app is a native Android WebView shell around the existing React/Vite application in `vidyadost-web/`. The production web bundle is packaged inside the APK; it is not loaded from a hosted website.

## Build locally

Requirements: Node.js 20+, JDK 17, Android SDK Platform 35, Android Build Tools 35.0.0, and Gradle 8.9.

From the repository root:

```bash
cd vidyadost-web
npm install
npm run build
cd ..
mkdir -p android/app/src/main/assets/www
cp -R vidyadost-web/dist/. android/app/src/main/assets/www/
cd android
gradle --no-daemon :app:lintDebug :app:testDebugUnitTest :app:assembleDebug
```

The debug APK is generated at:

```
android/app/build/outputs/apk/debug/app-debug.apk
```

## GitHub Actions build

The workflow is `.github/workflows/android-build-release.yml`. It builds the web app, copies the bundle into Android assets, installs the Android SDK and runs Android lint, JVM unit tests and the debug APK build. It then verifies the APK output and uploads an artifact named `Conceptify-Android-debug-APK`.

Open **Actions → Conceptify Android APK → latest successful run → Artifacts** to download it.

## Install on Android

1. Download and extract the artifact ZIP.
2. Open `app-debug.apk` on the Android phone.
3. Allow the browser or file manager to install unknown apps when Android asks.
4. Install Conceptify.

The debug APK uses the automatically generated Android debug signing key. It is for testing and sideloading, not a Play Store release. A production release needs a private upload keystore and proper signing configuration stored as GitHub Actions secrets.

## Current boundaries

- The app content and IndexedDB/localStorage data are stored locally in the WebView origin. The app shell does not require a public website to load.
- External web, phone and email links are handed to Android.
- JSON backup import uses the Android document picker.
- This wrapper does not add cloud sync, hosted authentication, remote AI inference or a local LLM.
- Java code execution remains unavailable; the current Code Lab Java track is an editor, not a compiler.
- The CI build validates lint, JVM unit tests and APK packaging. It does not perform physical-device interaction tests or Play Store publishing.

## Project files

- `android/app/src/main/java/com/conceptify/learning/MainActivity.kt`: WebView host, asset loader, file picker and navigation behavior.
- `android/app/build.gradle.kts`: Android application configuration.
- `android/app/src/main/AndroidManifest.xml`: package permissions and launcher activity.
- `.github/workflows/android-build-release.yml`: repeatable Android APK pipeline.
- `android/README.md`: build instructions.
