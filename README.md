# Conceptify

Conceptify is a mobile-first learning application with four primary screens: Home, Analysis, Courses and Profile.

## Application architecture

- **Android runtime:** Java 17 for the Activity, platform integration and WebView host.
- **Native learning core:** Rust compiled as Android shared libraries for learning-point, heart and progress rules.
- **JNI integration:** C++17 connects the Java application to the Rust native core.
- **Web and PWA:** React, Vite and JavaScript provide the existing responsive UI for browser use and are bundled as local APK assets for Android.

The native migration preserves the current four-tab frontend and moves the Android host and selected learning-rule calculations into Java/Rust/C++ without changing the existing scoring defaults.


## Target production architecture

The complete offline-first Android + PWA architecture, including Rust ownership, the thin JNI/C++ boundary, local event-log synchronization, secure API gateway, identity, AI provider routing, asynchronous OCR and Java sandbox workers, data plane, observability and release operations is documented in [SYSTEM-ARCHITECTURE.md](SYSTEM-ARCHITECTURE.md).

**Architecture status:** this is the target design and delivery roadmap. It does not mean that the cloud backend, remote AI providers, authentication, OCR workers, Java execution sandbox, PostgreSQL, object storage or production Play Store operations are already deployed. See the implementation-status matrix in the architecture document for the verified current boundaries.

## Run the web/PWA frontend

```sh
cd vidyadost-web
npm install
npm run dev
```

Production web build:

```sh
npm run build
npm run preview
```

## Android build

See [android/README.md](android/README.md) for the Java + Rust + C++ build process and required Android NDK toolchain.

## Current implementation scope

The application includes a responsive four-tab interface, local learning progress, XP, streaks, course progress, skill analytics, language-learning starter content, coding challenges, school subject outlines, theme/language preferences, backup import/export and offline PWA support.

Production authentication, cloud synchronization, a verified full textbook corpus, OCR/handwriting recognition, remote AI inference and release signing remain separate backend/product tasks; they are not represented as completed by this migration.
