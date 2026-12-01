# Linvo

Free, responsive language-learning website for English 🇬🇧 and Polish 🇵🇱.

## Version 0.7 — courses

- **128 lessons for each language**, with **1,008 vocabulary items and phrases per language** (**2,016 entries total**).
- Levels: **A1 — 40**, **A2 — 32**, **B1 — 32**, **B2 — 8**, **C1 — 8**, **C2 — 8** lessons for each language.
- The 48 newest lessons include original teaching notes and eight practice expressions, translated into all 7 interface languages: English, Ukrainian, Russian, Polish, German, Japanese and Simplified Chinese.
- Hear the study phrase in English or Polish; hear its translation and lesson notes in the interface language (depending on browser voices).
- Filter courses by level, practise with quizzes and flashcards, and search the dictionary.
- Saved XP, completed lessons, reviews and light/dark theme preferences are retained.

**B2–C2 sections are short introductions to advanced vocabulary and usage, not CEFR proficiency assessments or certification.**

## Usage

This is a static HTML/CSS/JavaScript app without paid APIs or backend. To preview locally, run `python -m http.server 8080` and open `http://localhost:8080/`.

Commits to `main` deploy automatically via GitHub Actions to [Linvo](https://4mywebs.github.io/Linvo/).

Progress and preferences are saved in browser localStorage only; accounts and cross-device synchronization are not available.
