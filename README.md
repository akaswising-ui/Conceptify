# Conceptify

Conceptify is a mobile-first learning application with four primary screens: Home, Analysis, Courses and Profile.

## Application architecture

- **Android runtime:** Java 17 for the Activity, platform integration and WebView host.
- **Native learning core:** Rust compiled as Android shared libraries for learning-point, heart and progress rules.
- **JNI integration:** C++17 connects the Java application to the Rust native core.
- **Web and PWA:** React, Vite and JavaScript provide the existing responsive UI for browser use and are bundled as local APK assets for Android.

The native migration preserves the current four-tab frontend and moves the Android host and selected learning-rule calculations into Java/Rust/C++ without changing the existing scoring defaults.


## Target production architecture

Conceptify now follows a **free/serverless-first hybrid architecture**, hardened with explicit threat modelling, browser/API security, encrypted local storage boundaries, account lifecycle, sync replay protection, student privacy, AI safety, OCR isolation, disaster recovery and production acceptance gates:

- Android: Java UI + thin JNI, Rust-owned primary logic, and C++ only for the JNI bridge/existing native CV/DSP/parsing libraries.
- PWA: Service Worker + Cache API, IndexedDB and a durable offline outbox.
- Sync: append-only events, version vectors, idempotency keys, exponential retry and recoverable DLQ.
- Backend: serverless edge gateway, managed identity, AI Tutor Provider A/B router, local-first OCR with cloud fallback, and managed curriculum delivery.
- Java: v1 static/source checks and optional BYO runner; v2 isolated execution only after security review.
- Operations: free-tier-aware CI/CD, external keystore, Play App Signing and crash/ANR/DLQ monitoring.

The full target design, implementation-status matrix and delivery roadmap are documented in [SYSTEM-ARCHITECTURE.md](SYSTEM-ARCHITECTURE.md).

**Architecture status:** this is the target design, not a claim that its cloud services are already deployed. The repository currently has the client prototype and Android debug-build pipeline. Remote authentication, sync backend, AI provider routing, hybrid OCR integration, managed data services and hosted Java execution remain implementation tasks. Free-tier quotas are treated as hard limits; offline fallback is part of the design.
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


## Conceptify Learning Studio

The root website entry point now loads the same React application used by the Android/PWA packaging workflow in `vidyadost-web/`. This keeps the website and Android app on the same feature set.

Language Studio includes:
- 40 searchable language paths, each using **5 Seasons × 12 Units × 9 Chapters × 60 Lessons = 32,400 lesson slots** (1,296,000 slots across 40 languages).
- Five season themes, 12 shared unit topics and 9 different chapter topics, with 60 lesson IDs per chapter.
- One new, deduplicated native-script vocabulary entry per new lesson; four recall rounds span Vocabulary, Listening, Reading, Grammar, Writing and Speaking. Incorrect answers re-enter the queue and mastered words receive spaced review.
- 34 imported starter vocabulary packs from the supplied Lingua HTML (408 source entries total), existing localized seeds for the full catalogue, and per-language Script Guide/dictionary imports.
- Independent per-language progress, XP, hearts, streaks, daily challenges, review schedules and persistent IndexedDB/localStorage storage.
- Import support for the supplied Conceptify Lingua JSON progress shape.
- Lesson slots without a loaded unique vocabulary entry stay locked; the lesson index is not represented as 1.296 million verified translations.

The language curriculum is a beginner starter programme. The six exercise modes include device speech/audio capabilities where supported; speech recognition and text-to-speech availability varies by browser/device. See [the web app implementation notes](vidyadost-web/README.md) and [the language curriculum tests](vidyadost-web/src/tests/languageCurriculum.test.js).


The current seasonal implementation and content boundaries are documented in [vidyadost-web/README.md](vidyadost-web/README.md). The full lesson-slot export is available as a generated 194.93 MiB CSV manifest; its content-status column identifies entries that still require reviewed language-specific vocabulary.
