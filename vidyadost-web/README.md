# Conceptify Web

A mobile-first learning companion built as an independent React + Vite module inside the AI-Dost-Android repository. It does not modify the Android release pipeline or replace the native Android source.

## Run locally

Requirements: Node.js 20 or newer and npm.

1. Open a terminal in this directory.
2. Run npm install.
3. Run npm run dev.
4. Open the local URL printed by Vite.

Create a production build with npm run build. The output is written to dist/.

## Included learning flows

- Home: AI Dost greeting, local quick-tutor prompts, recent chat history, session entry point, XP, streak and hearts.
- Analysis: subject time donut chart and Logic / Creativity / Focus proficiency bars.
- Courses: Intro to AI, Advanced Maths, Chinese HSK1 and Python Basics progress cards.
- Language Studio: Chinese, English, Spanish, French, Japanese, and Hindi / Sanskrit starter drills with multiple-choice and word-tile questions.
- Code Lab: Python guided function checks, JavaScript execution in a restricted sandboxed frame, HTML/CSS isolated preview, and a Logic challenge validator.
- School Hub: CBSE, ICSE / ISC, HBSE, UP, Maharashtra and Rajasthan board selectors; Class 6–12; subject and chapter filters; notes, formulas, MCQs and practice sets.
- Profile: editable student name, theme, notification and sound preferences, Hindi / English UI preference, achievements.

## State and privacy

XP, streak, hearts, chat history, course progress, time spent, skill indicators and profile preferences are saved in browser localStorage. No login, cloud sync, analytics endpoint or AI-provider API is configured. The AI Dost chat is a small local study helper in this starter implementation, not a connected generative-AI service.

Python and Logic activities use guided validators for the included starter challenges rather than a general-purpose interpreter. JavaScript runs in a sandboxed iframe with network connections blocked by the frame CSP. HTML/CSS previews also run in an isolated frame. Do not paste secrets or sensitive information into the code editor.

The included school notes, formulas and questions are starter practice material. They are not a complete or officially verified board syllabus; learners should use the current official board syllabus and textbooks for full coverage.

## Project layout

- src/App.jsx — application shell, tab navigation, persistent learning state and local tutor.
- src/data.js — featured courses, language drills, coding tracks and starter school content.
- src/lib/storage.js — local persistence and initial state.
- src/components/BottomNav.jsx — persistent four-tab navigation.
- src/components/LanguageDrill.jsx — interactive language practice.
- src/components/CodeLab.jsx — coding editor, guided checks and isolated previews.
- src/components/SchoolHub.jsx — board, class, subject and study-tool selectors.
- src/pages/ — Home, Analysis, Courses and Profile screens.
- src/styles.css — dark neon responsive design system.

The Android app and its existing build workflow remain at the repository root.