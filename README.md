# Linvo

Free, responsive website for learning English 🇬🇧 and Polish 🇵🇱.

## Linvo 1.0: 350 lessons per language

Each language now offers **350 themed mini-lessons** and **2,340 words or example phrases**. In total, both English and Polish provide **700 lessons** and **4,680 learning entries**.

| CEFR-themed level | Lessons per course |
| --- | ---: |
| A1 | 77 |
| A2 | 69 |
| B1 | 69 |
| B2 | 45 |
| C1 | 45 |
| C2 | 45 |
| **Total** | **350** |

This release adds 90 lessons per learning language (15 per level), with six vocabulary or phrase entries per new lesson. The 540 new learning entries in each course have independently written English and Polish versions, plus Ukrainian, Russian, German, Japanese and Simplified Chinese translations. Lesson names and teaching notes are also localized.

The content spans foundational nouns, calendar dates and travel dialogues through discussions, research vocabulary, formal correspondence, rhetorical devices, idioms, and precise language.

**Important:** The B2, C1 and C2 modules are short, thematic vocabulary and phrase units, not complete CEFR-level curricula or a proficiency certification.

## Features

- Learn English or Polish, with an English default UI.
- Interface languages: English, Ukrainian, Russian, Polish, German, Japanese, Simplified Chinese.
- Lesson translations and speech use your UI language; study words are spoken in the language you are learning, subject to installed browser/OS voices.
- Level filtering, quizzes, flashcards, dictionary search, reviews, XP, streaks, and light/dark theme.
- Previous lesson IDs remain unchanged so local completion, review history and preferences are preserved.
- Progress is saved in the current browser only, without an account or cross-device sync.

## Running and publishing

No paid API or backend is required. For local preview run `python -m http.server 8080`, then open http://localhost:8080/.

Pushes to `main` deploy to https://4mywebs.github.io/Linvo/ using GitHub Actions.
