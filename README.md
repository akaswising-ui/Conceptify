# VidyaDost

VidyaDost is a mobile-first learning application with four primary screens inspired by the supplied dark cyan reference: Home, Analysis, Courses, and Profile.

## Run locally

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## Implemented in this starter

- Responsive four-tab interface with navy/cyan styling and animated AI Dost avatar.
- Local progress persistence, XP, streaks, goals, activity history, course progress, and analytics based on completed sessions.
- Local study-guide chat with clearly labelled built-in responses; this is not a connected cloud generative-AI service.
- Chinese HSK1 starter drills and selectable language pathways.
- JavaScript challenge runner inside a sandboxed iframe; Python and Java require a configured backend runner and are not falsely reported as executed.
- Interactive board, class, and subject selectors with starter study outlines.
- Theme/language preferences, achievements, browser notification permission, offline PWA shell and service-worker caching.

## Not yet production-complete

This frontend does not include production authentication/account recovery, parent consent workflow, cloud synchronization, a verified complete NCERT/CBSE/state-board textbook corpus, OCR/handwriting recognition, remote AI inference, an offline LLM model, or a hardened server-side Python/Java runner. Those require backend services, verified/licensed content, model/runtime assets and production credentials. Local browser progress is scoped to this browser and device.

## Build validation

GitHub Actions validates TypeScript/Vite production compilation and PWA assets in `.github/workflows/vidyadost-web.yml`.


## Existing Android documentation

- [Android release guide](ANDROID-RELEASE-GUIDE.md)
- [Offline LLM guide](docs/LOCAL_LLM_OFFLINE_GUIDE.md)
