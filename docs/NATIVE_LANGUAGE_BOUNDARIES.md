# Conceptify Runtime Language Boundaries

This document defines which runtime owns each part of the learning application. Java remains the application and state owner; C++ and Rust are called through the existing Android JNI bridge.

## Responsibility map

| Runtime | Owns | Must not own |
|---|---|---|
| Java | Android screens, course/unit navigation, lesson sequence, answer controls, XP, streaks, hearts, certificates, local persistence, profile and progress | Native vocabulary ranking or unsafe submission policy |
| C++ | Unicode vocabulary lookup/ranking over Java-provided entries, batch answer scoring and low-level JNI bridging | User-visible course state or the source-of-truth database |
| Rust | Strict validation of vocabulary entries, academic lesson records and coding submissions; bounded input checks and safety preflight results | Android Views or learner navigation |

## End-to-end flows

### Duolingo-style language learning

1. Java renders language, unit, script lab, word notebook and review screens. Java stores vocabulary, review intervals, XP and progress.
2. Before a new vocabulary card is stored, Java calls Rust validation through JNI. Chinese entries must contain Hanzi; Japanese entries must contain Hiragana, Katakana or Kanji. All entries have bounded field sizes and reject invalid control characters.
3. When a learner searches the notebook, Java sends target word, reading and meaning strings to the C++ Unicode search function. C++ returns matching row indexes ranked as exact, prefix and substring matches. Java renders the returned cards.
4. Japanese/Chinese search operates on words that are already in the learner's notebook. This is not a preloaded dictionary or a translation service.

### Coddy-style coding lessons

1. Java owns the coding catalogue, task/hint/example cards, source editor, drafts, lesson completion, XP and certificates.
2. On submission, Rust checks the required exercise token, input size, balanced delimiters, selected entry-point requirements and a short list of unsafe runtime APIs and obvious unbounded-loop patterns.
3. Rust returns a status code. Java displays the reason and only records lesson completion after a valid result.
4. This is a static preflight validator, not a complete compiler and not a process sandbox. It does **not** execute learner code inside the Android app. A real code runner requires a separately deployed isolated worker with time, memory, file-system, network and output limits; that service is not included in this repository build.

### School learning

1. Java owns board/class/medium/subject/chapter navigation, lesson cards, MCQ screens, answer feedback, progress, XP, streaks and hearts.
2. Before teacher-authored or extracted academic content is stored/indexed, Java calls Rust to validate board ID, academic-year format, class 1–12, medium, subject, chapter, topic and text bounds.
3. C++ batch scoring compares submitted answers with expected answers and returns correct-count and weighted-points totals. Java remains responsible for applying XP, streak and progress updates.
4. Academic RAG retrieval still filters passages by board, year, class, medium and subject and only accepts latest teacher/editor-verified chunks.

## JNI safety and limits

- Native entry points reject null arrays/strings and cap vocabulary searches at 50,000 entries, search strings at 128 UTF-16 code units, and result lists at 100 items.
- Batch scoring is capped at 10,000 answers and clamps negative point weights to zero.
- Rust coding preflight rejects source larger than 64 KiB. It flags selected process, file-system, network, unsafe-pointer and obvious infinite-loop constructs.
- Rust academic validation checks a lowercase board ID, a consistent YYYY-YY academic year, class 1–12, bounded medium/subject/chapter/topic fields and a 24,000-byte UTF-8 text limit. Vocabulary target/reading/meaning fields are also capped in UTF-8 bytes.
- The Java path has validation fallbacks when the native library cannot load. Native acceleration is optional; Java remains the application source of truth.

## Development sequence

Change one responsibility at a time. Complete the Java UI/state flow first, add the matching native interface, then add focused Rust/C++ tests and the Android unit tests. Do not add lesson progress or award XP from an unchecked submission. Do not claim that static validation is equivalent to sandboxed execution.
