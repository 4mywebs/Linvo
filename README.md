# Linvo

Free, responsive language-learning website for **English** 🇬🇧 and **Polish** 🇵🇱.

## Linvo 1.1 — 470 lessons per learning language

The English and Polish courses now each contain **470 lesson and practice sessions** with **3,060 learning entries** (including review repetitions). Together, they offer **940 sessions** and **6,120 study-entry appearances** across the two languages.

| CEFR-themed level | Sessions per study language |
| --- | ---: |
| A1 | 97 |
| A2 | 89 |
| B1 | 89 |
| B2 | 65 |
| C1 | 65 |
| C2 | 65 |
| **Total** | **470** |

### What is new in v1.1?

- **40 new themed lessons per language**: 20 A1 vocabulary topics (120 new words and phrases) and 20 A2 real-life dialogue topics (120 new phrases).
- **80 new mixed-review sessions per language**: 20 each at B1, B2, C1 and C2, combining previously studied expressions from different lessons. These sessions offer additional quizzes, listening and practice but **do not add 480 new unique terms**; their entries intentionally repeat previous material.
- **720 additional lesson-entry appearances per language**, of which 240 are newly authored and 480 are selected for spaced mixed review.
- All new A1/A2 entries, title text, and instructions have complete translations in seven UI languages: English, Ukrainian, Russian, Polish, German, Japanese and Simplified Chinese.
- Advanced review expressions reuse previously authored seven-language translations. All review IDs are new; existing lesson IDs are unchanged so completion state and previous progress persist.

### Features

- Study English or Polish; English is the default UI language.
- Interface supports English, Ukrainian, Russian, Polish, German, Japanese and Simplified Chinese.
- Study text pronunciation in the target language and interface-language translation pronunciation, subject to available system voices.
- Lessons and quizzes, vocabulary dictionary, flashcards, spaced repetition, level filters A1–C2, XP, streaks, and light/dark settings.
- Progress lives in current browser localStorage, with no account or cross-device syncing.
- No paid services or backend; static HTML/CSS/JavaScript.

**Note:** These are themed vocabulary, dialogue and review units. The B2–C2 content is not a complete accredited CEFR curriculum or certification.

### Run locally

Use `python -m http.server 8080` and open http://localhost:8080/.

GitHub Actions publishes `main` at https://4mywebs.github.io/Linvo/.
