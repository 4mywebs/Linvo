# Linvo

Free, responsive website for learning **English** 🇬🇧 and **Polish** 🇵🇱.

## Course library (v0.8)

- **200 lessons per study language**, each with vocabulary or phrase practice.
- **1,440 entries per language** (2,880 learning entries across English and Polish).
- Levels for each language: **A1: 52**, **A2: 44**, **B1: 44**, **B2: 20**, **C1: 20**, **C2: 20**.
- New release adds **72 lessons and 432 example expressions per language**.
- Translations and lesson guides in all 7 interface languages: English, Ukrainian, Russian, Polish, German, Japanese and Simplified Chinese.
- Pronunciation in the **studied language**, while translations and lesson guides are read in the **interface language** where the browser has a suitable voice.
- Learn through lessons, quizzes, flashcards, review and a searchable dictionary, with filters for all six levels.
- Previous lesson IDs are unchanged, retaining completed-lesson progress, XP, review history and light/dark preferences in localStorage.

**Advanced B2, C1 and C2 modules introduce higher-level expressions, argumentation and language awareness. These short modules are not equivalent to comprehensive CEFR courses or certification.**

## Running locally

The site uses plain HTML, CSS and JavaScript (no backend or paid services). Run `python -m http.server 8080` and open http://localhost:8080/.

## Deployment

Every commit to `main` deploys automatically through GitHub Actions to https://4mywebs.github.io/Linvo/.

Learning progress is stored only in the current browser. No account or device synchronization is provided.
