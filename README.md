# Linvo

Free learning website for **English** 🇬🇧 and **Polish** 🇵🇱.

## Curriculum — v0.9

Each learning language now contains **260 lessons** with **1,800 words and example phrases**. Together: 520 bilingual lesson presentations and 3,600 study entries.

| CEFR level | Lessons per learning language |
| --- | ---: |
| A1 | 62 |
| A2 | 54 |
| B1 | 54 |
| B2 | 30 |
| C1 | 30 |
| C2 | 30 |
| **Total** | **260** |

**What's new in 0.9:** 60 brand-new themed lessons per language, 10 at each level A1–C2, with six examples in each lesson. The 360 new study entries per language include fully authored English and Polish wording plus Ukrainian, Russian, German, Japanese and Simplified Chinese translations.

Existing lessons remain unchanged; their IDs and stored progress are retained.

### Features

- Course language: English or Polish; the default interface is English.
- Interface translations: English, Ukrainian, Russian, Polish, German, Japanese and Simplified Chinese.
- Each new lesson also includes a short guide translated into all seven interface languages.
- Pronunciation of study text in the study language and translations in the interface language (if the browser/OS has the required voices).
- Level filters for A1–C2, lessons, quizzes, vocabulary search, flashcards, reviews, XP, streaks, and light/dark theme.
- Existing progress stays in browser localStorage; there are no accounts or device sync.

**CEFR note:** The advanced B2, C1 and C2 collections are short themed practice units, not full proficiency certification or a comprehensive CEFR exam.

### Running and hosting

Static HTML/CSS/JS with no paid API and no server required. Preview with `python -m http.server 8080` and browse to http://localhost:8080/.

GitHub Actions automatically publishes `main` to https://4mywebs.github.io/Linvo/.
