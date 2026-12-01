# Linvo

A free and responsive English 🇬🇧 and Polish 🇵🇱 learning website, published at https://4mywebs.github.io/Linvo/.

## Linvo 1.3 — exactly twice as many learning sessions

The two courses each contain **3,340 lessons and learning sessions** (previously 1,670), across six CEFR-themed levels. Combined, the site contains **6,680 sessions**. In version 1.3, both courses receive **1,670 new, uniquely composed practice sessions**.

| CEFR-themed level | Previous per course | New per course | Growth |
| --- | ---: | ---: | ---: |
| A1 | 297 | 594 | 2× |
| A2 | 289 | 578 | 2× |
| B1 | 289 | 578 | 2× |
| B2 | 265 | 530 | 2× |
| C1 | 265 | 530 | 2× |
| C2 | 265 | 530 | 2× |
| **Total** | **1,670** | **3,340** | **2×** |

### What has been added?

The **1,670 new sessions per language** are skill-focused combinations of six previously written and translated phrases, selected from six distinct lessons at the same level. They have stable IDs and distinct sets, and are tagged with appropriate methods such as listening, reverse translation, typing, multiple-choice, and mixed review.

**These are 1,670 new training sessions, not 1,670 new independently authored vocabulary topics or 10,020 new words.** The combined session entries include intentional repetition for reinforcement. There are approximately **20,280 word/phrase appearances per course including review repetitions**, not 20,280 unique words.

### Learning functionality expanded

- **Four quiz methods (previously two):** multiple-choice, typed answers, **listening dictation** (hear the target phrase without seeing it, then type it), and **reverse translation** (read the interface-language translation and write the phrase in the learning language).
- **Skill-specific session recommendations**, plus a choice of all four modes at any lesson.
- A **skill filter** in the lessons catalogue (listening, reverse translation, writing, multiple choice, mixed review), along with level, title/phrase search and themed/review/saved filters.
- **Mistake notebook:** incorrect answers are recorded independently for English and Polish. A dedicated practice focus repeats missed words; correct answers remove them from the notebook.
- **Keyboard shortcuts:** Space to flip flashcards, left/right arrow to mark review, 1–4 to select multiple-choice answers, Enter to advance after answering.
- Existing **XP, streaks, dark/light mode, flashcards, spaced repetition, saved lessons, progress charts, seven-language interface and JSON backup export/import** remain.
- Performance controls: 36 visible lessons per page, 50 dictionary entries per page, 30 flashcards per round. The dictionary excludes repeated study material.
- All *new interface labels and learning guides* are provided for **English, Ukrainian, Russian, Polish, German, Japanese and Simplified Chinese**. Pronunciation relies on the voices available in the user's browser/OS.

### Learning language and progress

The study languages are English and Polish. The default interface is English; switch the interface language independently in the header or Settings. Progress is stored locally in your browser and is **not synchronized between devices** automatically; use Settings → Backups to transfer it.

Previous lesson IDs and stored progress are retained; newly available sessions make the overall completion denominator larger.

**CEFR warning:** These are themed language learning and review exercises, not complete accredited courses or a CEFR exam certificate.

### Develop and test locally

No paid APIs or backend are required. Start a local server:

```sh
python -m http.server 8080
```

Run regression tests with Node.js:

```sh
node --test tests/linvo.test.cjs
```

GitHub Actions checks JavaScript and regression tests before deploying the `main` branch to GitHub Pages.
