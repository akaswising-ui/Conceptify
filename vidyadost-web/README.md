# Conceptify

Conceptify is a mobile-first learning studio in the `vidyadost-web/` directory of this repository. It preserves the original four-screen design language: Home, Analysis, Courses and Profile, with a persistent bottom dock and dark cyan/blue visual system.

## Run locally

Requirements: Node.js 20 or newer and npm.

```sh
cd vidyadost-web
npm install
npm run dev
```

Create a production build with `npm run build`; Vite writes the output to `dist/`.

## Implemented in this branch

- Four-tab application shell with Conceptify branding, responsive mobile layout, search and in-app notifications.
- Conceptify Tutor local assistant with arithmetic and topic-specific explanations, saved conversation history and optional browser speech input.
- Session planner for AI Tutor, Maths, Language, Coding, School Board, Revision, Daily Challenge and Mock Examination entry flows.
- Four featured courses: Intro to AI, Advanced Maths, Chinese HSK1 and Python Basics.
- Duolingo-style Language Studio with a searchable 46-language catalogue. It includes the language targets currently listed in Duolingo's English-speaker catalogue, plus six Conceptify extension paths requested for Traditional Chinese, Sanskrit, Urdu, Bengali, Central Thai and Marathi. English is presented as a course for Hindi speakers. Each path has four units and eight chapters covering vocabulary, grammar, listening, reading, writing, speaking and speech-recognition practice. Each language has its own starter phrase pack, progress key, daily challenge completion and personal score; completed lessons award XP and update the existing streak/hearts/achievement ledger. Course content is original Conceptify starter material and is not copied from Duolingo.
- Interactive coding editor tracks for Python, JavaScript, HTML/CSS, Logic and Java. Code Lab supports local project save/load, copy and reset controls. Java source editing is available, but Java compilation is deliberately disabled because no secure Java runner backend is configured. Python/Logic activities are guided validators, not general language runtimes.
- School-board revision starter content for CBSE, ICSE, ISC, HBSE, UP, Maharashtra, Rajasthan and an extensible Other State Board option, Classes 6–12, and a broad subject selector.
- Analysis charts calculated from successfully completed activity records, with daily/weekly/monthly filters, weekly activity and goal progress.
- XP, streak, course completion indicators, practice hearts, achievements and an activity history ledger.
- IndexedDB persistence with a localStorage fallback and JSON export/import controls.
- PWA shell caching for repeat visits and basic offline navigation after the app has been loaded once.

## Honest service boundaries

- AI Dost is a **local deterministic study helper** in this build. No remote generative-AI model, hosted inference endpoint, cloud account service or cloud sync is configured. It must not be treated as a general-purpose AI model.
- Browser speech recognition is shown only where the browser exposes a supported API. Text-to-speech, image question understanding and PDF extraction are not wired to an AI service.
- Java is present as an editable coding track, but it is not compiled or executed in this build because no secure Java runner backend is configured. Python and Logic use challenge-specific validators rather than Python/Logic interpreters. JavaScript runs in a sandboxed browser frame; HTML/CSS uses an isolated preview. Code Lab supports local save/load, copy and reset actions.
- School-board pages contain editable starter learning material, not a verified complete official syllabus for every board, class and academic year. Board/class selectors are organizational filters; content must be verified against the current official textbooks before being represented as official.
- In-app notifications are displayed in the application. Scheduled background push notifications and cloud messaging are not configured.
- Offline support caches the web shell and stores progress locally. It does not include a local LLM, remote synchronization or guaranteed offline access to every future route before that route has been cached.
- Authentication, password recovery, account deletion on a server, secure account credential storage and a hosted backend API are not configured. Data deletion in the app clears the local browser copy only.

## Structure

- `src/App.jsx` — application shell, session routing, tutor, activity ledger and local backup flow.
- `src/components/SessionPlanner.jsx` — configurable learning session selector.
- `src/components/UtilityCenter.jsx` — in-app search and notifications.
- `src/data.js` — editable course, language, coding and board starter data.
- `src/lib/storage.js` — IndexedDB and localStorage persistence.
- `src/pages/` — Home, Analysis, Courses and Profile.
- `src/styles.css` — neon glass UI and responsive components.
- `public/sw.js` — application shell cache for offline revisit support.

The Android source and Android release workflow remain separate from this web module.


### Coding editor update

The code lab now includes six visible tracks, line numbers, Tab/Enter indentation helpers, reset, copy and locally persisted save controls. Saved snippets restore when a track is reopened. The Java entry is deliberately labelled as source-structure validation only; it is not represented as a working compiler. A secure server-side JVM runner with authenticated requests, container isolation and resource limits is still required for real Java execution.
\n\n### Language Studio boundaries\n\n- Text-to-speech uses the browser/device speech engine. Speaking and pronunciation checks use browser speech recognition where available; the transcript is compared with the target phrase and is not presented as a phoneme-level accent score. Unsupported browsers show an explicit capability message.\n- Tai is a language-family label rather than one single standardized language. The included starter content is Central Thai and is identified as such in the course; other Tai varieties should be added as separate language tracks with reviewed content.\n- The leaderboard page displays the learner's private seven-day language XP. A shared/global leaderboard is not enabled because this repository has no user accounts or leaderboard API; the UI does not fabricate other learners or rankings.\n

### Expanded language catalogue

- The Language Studio catalogue now contains 46 searchable paths. The course target list is based on the languages displayed in Duolingo's current public English-speaker course catalogue, with the six additional Conceptify paths clearly labelled as extensions.
- Each path has its own lesson phrase pack and progress record. The eight lesson chapters cover vocabulary, grammar, listening, reading, writing, speaking, pronunciation and review; daily challenges, XP, hearts and streaks continue to use the existing learning ledger.
- The current lesson packs are starter material, not a claim of full curriculum parity with Duolingo. Duolingo's 148-course expansion refers to language-pair directions across supported interface languages, not 148 distinct target languages. This branch implements the broad target-language catalogue with English glosses (and an English course for Hindi speakers); it does not claim to reproduce every source-language/target-language pair.
