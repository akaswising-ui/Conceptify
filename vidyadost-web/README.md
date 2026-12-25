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
- Duolingo-style Language Studio with **40 searchable language courses**: English, Hindi, Chinese (Simplified), Chinese (Traditional), Japanese, Korean, Spanish, French, German, Italian, Portuguese, Russian, Arabic, Dutch, Turkish, Greek, Hebrew, Vietnamese, Indonesian, Swahili, Ukrainian, Polish, Irish, Welsh, Danish, Swedish, Norwegian, Finnish, Czech, Hungarian, Romanian, Sanskrit, Urdu, Bengali, Tai (Central Thai starter variety), Marathi, Tamil, Telugu, Gujarati and Punjabi. Every course now uses **5 seasons → 12 units per season → 2 sections per unit → 9 chapters per unit → 60 lessons per chapter = 32,400 lesson slots per language** (540 chapters per language). The five seasons are First Steps, Daily Life, Explorer, Connector and Fluency Path. The 12 units and 9 chapter topics are shared structural guides, while the lesson word must come from that language's own deduplicated vocabulary bank. Each new lesson uses one new word and six distinct exercise steps (Vocabulary, Listening, Reading, Grammar, Writing and Speaking) arranged across four recall rounds. Wrong answers return to the same lesson queue. Mastered words receive spaced review after 1, 3, 7, 14, 30 and 60 days; review does not create a second new lesson. Each language maintains independent completion, imported vocabulary, script mastery and review schedules. XP, hearts, streaks and daily challenges are retained. The full 32,400 *lesson slots* are generated for every course; only slots with a loaded unique vocabulary item are playable. A full 32,400-word verified lexicon for every language is not included in the uploaded examples and is not fabricated.
- Programming Studio with **39 searchable tracks**: 33 programming languages (Python, JavaScript, Java, C, C++, C#, PHP, SQL, HTML, CSS, Bash/Shell, MATLAB, Haskell, Erlang, Assembly, Groovy, Visual Basic, Rust, Go, Kotlin, Swift, TypeScript, Ruby, R, Dart, Scala, Perl, Lua, Elixir, Julia, Solidity, Objective-C and F#) plus six Conceptify tracks (Data Structures & Algorithms, Web Development, App Development, Machine Learning, Cybersecurity and Cloud Computing). Each track has its own syntax guide, reference sample, debug guidance, chapter topics and saved progress.
- School-board revision starter content for CBSE, ICSE, ISC, HBSE, UP, Maharashtra, Rajasthan and an extensible Other State Board option, Classes 6–12, and a broad subject selector.
- Analysis charts calculated from successfully completed activity records, with daily/weekly/monthly filters, weekly activity and goal progress.
- XP, streak, course completion indicators, practice hearts, achievements and an activity history ledger.
- IndexedDB persistence with a localStorage fallback and JSON export/import controls.
- PWA shell caching for repeat visits and basic offline navigation after the app has been loaded once.

- **Script School for all 40 language courses**: every course ID has an explicit writing-system curriculum, including alphabet letters and variants, abugida vowels/consonants/signs, abjad letters and reading marks, Japanese kana and beginner Kanji, Korean jamo and all 11,172 modern precomposed Hangul syllable blocks, and beginner Chinese Hanzi/radicals. Character inventories are searchable and paginated (120 visible items at a time), use device text-to-speech, support native-script typing checks, and save character mastery with the existing course progress. The Korean inventory generates all 11,172 modern precomposed Hangul syllable blocks rather than showing only a sample. Arabic and Hebrew courses are marked right-to-left; Urdu uses a right-to-left layout. Words & Phrases combines localized starter vocabulary/phrases with locally stored imported dictionary entries. Each language can import a JSON pack (up to 50,000 words and 50,000 characters per array, 10 MB per file), with native text/glyph, optional romanization, meaning and category; entries are searchable and individual mastery is saved. Download `public/language-dictionary-template.json`, change `languageId` to the active course ID, and add reviewed/licensed `words` and/or `characters` entries. Chinese Hanzi and Japanese Kanji are open-ended character systems, so shipped decks are beginner sets rather than claims of every character. No app can ship every word of every living language as a finite built-in list; comprehensive coverage requires curated, licensed dictionary packs.

## Honest service boundaries

- AI Dost is a **local deterministic study helper** in this build. No remote generative-AI model, hosted inference endpoint, cloud account service or cloud sync is configured. It must not be treated as a general-purpose AI model.
- Browser speech recognition is shown only where the browser exposes a supported API. Text-to-speech, image question understanding and PDF extraction are not wired to an AI service.
- Programming Studio currently performs source-shape checks in the browser; a successful source check is **not** a compiler or runtime execution. No native compiler, Python interpreter, JVM, SQL engine or remote sandbox is connected for these 39 tracks. The editor, syntax guide, reference samples, track navigation and local draft saving are available, but language execution must not be claimed until a secure per-language runner is installed.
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
### Five-season Language Studio merge

The current Language Studio combines the supplied three Conceptify Lingua files with the existing 40-course catalogue and Script School:
- The five season names and the 12 unit themes follow the first uploaded HTML.
- The 9 chapter topics, 60-lesson chapter pagination, 32,400 lesson-slot address space and four-pass recall queue follow the second uploaded HTML.
- The JSON progress shape is imported into the existing IndexedDB/localStorage state, retaining the active language, XP, hearts, streak, daily counters and completed lesson IDs when they are present.

- Main-app navigation is wired through Courses → Language Studio. The hierarchy is **Season → Unit → Section → Chapter → Lesson**; each unit has a Foundation Section (chapters 1–4) and an Application Section (chapters 5–9).
- Lesson player gives each of the six exercise modes its own step. Vocabulary and listening test meaning recall, reading tests written-form recognition, grammar displays the word's reviewed grammar note when supplied, writing checks native-script input, and speaking is clearly marked as self-assessed unless speech recognition is integrated.
- The first uploaded HTML contributes 408 starter vocabulary entries across 34 language word packs (12 source entries each). Existing localized seed content supplies the remaining catalogue languages. New word banks merge source words and dictionary imports, then deduplicate by normalized native-script spelling so one native word is not assigned to two new lessons in the same language.
- Each language has its own Script Guide, including character/script study and JSON word/character pack import. Imported dictionary packs remain language-scoped.
- The course path contains 1,296,000 addressable lesson slots across 40 languages (40 × 32,400). This is a path/index count, **not** 1,296,000 completed translations. A language needs 32,400 reviewed, unique native-word/meaning entries to populate every lesson; the UI reports the actual loaded vocabulary count and blocks unpopulated lesson slots instead of inventing words.
- Speaking uses the browser/device speech engine when available; the fallback is explicitly self-marked practice, not an automated pronunciation score.


### Programming Studio

- Main-app navigation is **Courses → Programming Studio**. The searchable catalogue contains 39 independent tracks: 33 language tracks plus the six named Conceptify engineering tracks.
- Every track exposes the same addressable course hierarchy: **5 seasons → 12 units per season → 2 sections per unit → 9 chapters per unit → 60 lessons per chapter = 32,400 lesson slots per track** (540 chapters per track). Sections divide chapters 1–4 and 5–9.
- Lesson practice uses six distinct tasks across four recall rounds: syntax recognition and logic building (round 1), code reading (round 2), debugging (round 3), and code writing plus live coding (round 4). A lesson is marked complete only after all six tasks pass.
- Lesson IDs and generated problem inputs are deterministic and unique per track/lesson coordinate. The topic title combines the season, unit and the selected track-specific chapter domain, producing 540 distinct chapter titles per track. Each lesson generates its own problem prompt and input values. This is a parameterized challenge generator, **not** a claim that 32,400 independently human-authored explanations or wholly unrelated underlying concepts have been editorially written for every track.
- Progress is stored per track in `codingCourseState` and `codingProgress`; XP, hearts, streaks and daily challenge records integrate with the existing app state. Code drafts and starter-project drafts are saved locally.
- The 33 named starter project packs are separate from the lesson-slot count and provide practical outcomes, recommended technology areas and skill tags.
- The original C++ console sample described the intended course engine, but it was not a compilable app module as pasted (it contained an unfinished control-flow tail and a mismatched sample-code member). The web app uses the React/JavaScript runtime already present in this repository. A C++ compiler has not been added to the web runtime.

New files:
- `src/programming/programmingCatalog.js` — 39 tracks and 33 starter project packs.
- `src/programming/programmingCurriculum.js` — curriculum shape, deterministic lesson generation, section mapping, practice sequence and source checks.
- `src/components/ProgrammingStudio.jsx` — catalogue, course path, practice player and project editor.
- `src/components/ProgrammingStudio.css` — dark-blue responsive interface.
- `src/tests/programmingCurriculum.test.js` — catalogue, hierarchy, uniqueness and source-validation tests.
