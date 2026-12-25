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
- Duolingo-style Language Studio with **40 searchable language courses**: English, Hindi, Chinese (Simplified), Chinese (Traditional), Japanese, Korean, Spanish, French, German, Italian, Portuguese, Russian, Arabic, Dutch, Turkish, Greek, Hebrew, Vietnamese, Indonesian, Swahili, Ukrainian, Polish, Irish, Welsh, Danish, Swedish, Norwegian, Finnish, Czech, Hungarian, Romanian, Sanskrit, Urdu, Bengali, Tai (Central Thai starter variety), Marathi, Tamil, Telugu, Gujarati and Punjabi. Every course has its own writing-system curriculum and a nested course map: **4 units → 8 sections → 8 chapters** (two sections per unit, one chapter per section). Each chapter contains six short exercise steps (recognition, sentence building, listening, reading, writing and speaking). Vocabulary items are repeated within lessons and later chapters; previously studied items return when their local review schedule is due (initially 1 day, then 3, 7, 14, 30 and 60 days after successful review). Chapter unlocks are sequential, each language maintains its own progress, and the existing XP/hearts/streak/daily-challenge ledger is retained. The course paths are localized beginner starter curricula, not a claim of complete fluency syllabi or a verbatim Duolingo clone.
- Interactive coding editor tracks for Python, JavaScript, HTML/CSS, Logic and Java. Code Lab supports local project save/load, copy and reset controls. Java source editing is available, but Java compilation is deliberately disabled because no secure Java runner backend is configured. Python/Logic activities are guided validators, not general language runtimes.
- School-board revision starter content for CBSE, ICSE, ISC, HBSE, UP, Maharashtra, Rajasthan and an extensible Other State Board option, Classes 6–12, and a broad subject selector.
- Analysis charts calculated from successfully completed activity records, with daily/weekly/monthly filters, weekly activity and goal progress.
- XP, streak, course completion indicators, practice hearts, achievements and an activity history ledger.
- IndexedDB persistence with a localStorage fallback and JSON export/import controls.
- PWA shell caching for repeat visits and basic offline navigation after the app has been loaded once.

- **Script School for all 40 language courses**: every course ID has an explicit writing-system curriculum, including alphabet letters and variants, abugida vowels/consonants/signs, abjad letters and reading marks, Japanese kana and beginner Kanji, Korean jamo and all 11,172 modern precomposed Hangul syllable blocks, and beginner Chinese Hanzi/radicals. Character inventories are searchable and paginated (120 visible items at a time), use device text-to-speech, support native-script typing checks, and save character mastery with the existing course progress. The Korean inventory generates all 11,172 modern precomposed Hangul syllable blocks rather than showing only a sample. Arabic and Hebrew courses are marked right-to-left; Urdu uses a right-to-left layout. Words & Phrases combines localized starter vocabulary/phrases with locally stored imported dictionary entries. Each language can import a JSON pack (up to 50,000 words and 50,000 characters per array, 10 MB per file), with native text/glyph, optional romanization, meaning and category; entries are searchable and individual mastery is saved. Download `public/language-dictionary-template.json`, change `languageId` to the active course ID, and add reviewed/licensed `words` and/or `characters` entries. Chinese Hanzi and Japanese Kanji are open-ended character systems, so shipped decks are beginner sets rather than claims of every character. No app can ship every word of every living language as a finite built-in list; comprehensive coverage requires curated, licensed dictionary packs.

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