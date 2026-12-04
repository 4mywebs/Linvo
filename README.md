# Linvo

Free English 🇬🇧 and Polish 🇵🇱 learning website: https://4mywebs.github.io/Linvo/

## Linvo 1.5 — Stability and quality update

- Accept explicitly authored answer variants, avoid confusing homonyms with synonyms in reverse translation, and prevent multiple-choice options with duplicate normalized translations.
- Restore an unfinished quiz only when session data is valid. Prevent a previous-language Academy quiz from remaining active when the learner switches languages.
- Stop repeated XP rewards on one solved Academy sentence and use local calendar dates for Academy study tracking.
- Due-only practice now contains only due vocabulary; the start button is disabled when the due queue is empty. Flashcard "known words" counts only words in the active dictionary.
- Validate incoming backups before changing progress and attempt to restore the previous data if a multi-part import fails. Harden imported Academy study records and detect failed writes.
- Refresh the offline application cache, remove a duplicate service-worker registration, check the syntax of **all** JavaScript sources in CI and run bilingual curriculum and Academy answer integrity tests.

These are automated and structural checks, not a guarantee that every translation is linguistically perfect or that every browser/device has been manually tested.

## Linvo 1.4

Linvo has **3,340 study sessions for English and 3,340 for Polish**, spanning CEFR-themed A1–C2 levels. The majority of these sessions are intentionally varied combinations of existing expressions for practice, **not 3,340 unique vocabulary units**.

### Academy — deeper learning in two languages

A new dedicated **Academy** section provides:

- **20 authored grammar lessons** (10 per study language), with localized explanations and **60 original multiple-choice practice questions**.
- **8 original graded reading passages** (4 per language), with translations in all seven interface languages and questions on understanding.
- **6 guided dialogues** (3 per language) with response choices and recorded completion.
- **Listening practice**: browser text-to-speech reads a phrase while the text stays hidden; you type what you hear.
- **Speaking practice**: browser speech recognition compares transcribed words with a phrase. It does **not** assess pronunciation quality or accent. Recognition availability and audio processing depend on the browser/service. Manual typed fallback is available.
- **Sentence builder**: reorder existing study phrases to form sentences.
- **Mini exams and an approximate placement check**; these are short self-assessments **not CEFR certification**.
- **Personal study plan**: minutes per day, days per week and recommended next grammar and reading lessons.
- **Personal vocabulary**: add and remove original phrases, then practise them with regular flashcards and quick exercises.

### Improvements

- Main-course completion is **shown separately from repeated practice sessions** and Academy achievements.
- Quiz progress is stored in sessionStorage so the regular study quiz can resume after refresh in the same tab.
- Speech settings include speed and browser-provided voice selection.
- Progress backups now include Academy study data and allow **merge** as well as replacement. Offline-only storage: no account required.
- Filtering/search, dark/light theme, review mistakes, saved lessons, and keyboard shortcuts remain.
- **PWA/offline support**: the service worker caches site resources for later offline use after a successful first load. Installation support depends on the browser; speech recognition may require internet access.
- The seven interface languages are English (default), Ukrainian, Russian, Polish, German, Japanese and Simplified Chinese.

### Technology

Static HTML, CSS and JavaScript, no paid API or required server. All user progress is stored locally on the device. Browser voice features vary by platform.

### Local testing and deployment

```sh
python -m http.server 8080
node --test tests/*.test.cjs
```

GitHub Actions tests JavaScript and runs regression tests before publishing `main` to GitHub Pages.
