# Linvo

Free, responsive language-learning website for **English** 🇬🇧 and **Polish** 🇵🇱.

## Courses

- **80 lessons in each learning language**, ranging from A1 foundations through A2 everyday situations to B1 communication.
- **624 vocabulary items and example phrases per language** (1,248 bilingual study entries in total).
- New lessons include a short teaching note in all seven supported interface languages.
- Translate into your selected interface language: English, Ukrainian, Russian, Polish, German, Japanese, or Simplified Chinese.
- Hear vocabulary in the studied language; hear translations and learning tips in your interface language, using browser text-to-speech voices when available.
- Filter lessons by A1 (32 units), A2 (24 units) and B1 (24 units). Practice through flashcards, typed answers, multiple-choice exercises and vocabulary search.
- Track progress with XP, daily streaks and spaced repetition. Choose light or dark mode.

## Technology and local use

HTML, CSS and JavaScript, no paid APIs or server required. Serve locally with `python -m http.server 8080`, then open `http://localhost:8080/`.

## Deployment

Each push to `main` deploys via GitHub Actions to [Linvo](https://4mywebs.github.io/Linvo/).

## Privacy

Progress and preferences are saved in browser `localStorage` and do not synchronize between devices.
