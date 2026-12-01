# Linvo

**Linvo** is a free, browser-based learning site for English 🇬🇧 and Polish 🇵🇱, with an English-default interface and seven UI languages.

## Version 1.2 — 1,670 learning sessions per language

Both language courses now have **1,670 lessons and practice sessions** each. Version 1.2 adds exactly **1,200 distinct mixed-practice sessions per language** (200 each at A1, A2, B1, B2, C1 and C2).

| CEFR-themed level | Sessions per language | New in 1.2 |
| --- | ---: | ---: |
| A1 | 297 | +200 |
| A2 | 289 | +200 |
| B1 | 289 | +200 |
| B2 | 265 | +200 |
| C1 | 265 | +200 |
| C2 | 265 | +200 |
| **Total** | **1,670** | **+1,200** |

### What the new 1,200 sessions contain

Each session combines six previously authored and translated expressions from **six distinct lessons at the same level**. Sets are deterministically generated with different combinations, and session IDs remain stable for saved progress.

**Important distinction:** these are **1,200 new mixed-revision practice sessions, not 1,200 independent newly written vocabulary topics**. Each course contains **10,260 study-entry appearances including repeat practice**, rather than 10,260 unique words. This prevents misleading vocabulary totals. The 1,200 sessions are available both for English and for Polish; they do not require any translation service.

### New site functionality and bug fixes

- **Search lessons and phrases**, filter by level and by **themed lessons / reviews / saved lessons**.
- **Pagination (36 lessons per page)** so thousands of cards do not render at once.
- **Paginated dictionary (50 entries per page)** with word/translation search, excluding repeated review expressions from dictionary counts.
- **Flashcard practice limited to 30 cards per round**, with duplicate terms removed from the source vocabulary pool.
- **Saved lessons** persist locally for each learning language.
- **Export progress** as a JSON backup and **import on another device** in Settings. Import replaces current progress after confirmation; the JSON is validated.
- **Practice focus** for all vocabulary or vocabulary due for review.
- Quiz prompts now correctly refer to the **interface language** instead of always Ukrainian. Multiple-choice distractors are filled to four choices when available.
- Existing lesson IDs, course progress, settings, XP and review history are retained.
- New controls have translations in **English, Ukrainian, Russian, Polish, German, Japanese and Simplified Chinese**, plus light/dark styling.

### Technology

Linvo runs on static HTML, CSS and JavaScript, without user accounts, backend dependencies or paid APIs. Progress is stored in localStorage on the current browser; use the backup export/import controls to move it between browsers or devices.

**CEFR note:** Levels are themed practice groups, not full accredited curricula or language certification.

Run locally using `python -m http.server 8080` and visit http://localhost:8080/.

### Testing and deployment

`node --test tests/linvo.test.cjs` runs automated checks for lesson counts, seven-language translations, unique practice sets, pagination, saved lessons, quizzes, and backups. GitHub Actions runs tests before deploying `main` to https://4mywebs.github.io/Linvo/.
