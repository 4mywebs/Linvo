# Linvo

A lightweight, responsive website for learning **English and Polish**, with a light theme.

## Available features

- 8 A1 lessons for English and 8 for Polish, including pronunciation.
- Flashcards, vocabulary search, multiple-choice and typing quizzes.
- XP, daily goals, activity history, spaced repetition and progress saved in localStorage.
- Separate **learning language** (English or Polish) and **interface language** (English, Ukrainian, Russian, Polish, German, Japanese, Simplified Chinese).
- Light theme by default with optional dark mode, adjustable in Settings and saved in the browser.
- English interface by default. All UI strings and starter lesson content have bundled translations; switching works offline after loading.
- No accounts, backend, paid APIs or tracking.

## Preview locally

Open `index.html` in a browser or use:

```sh
python -m http.server 8080
```

Open http://localhost:8080/.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml` and publishes the static site to [GitHub Pages](https://4mywebs.github.io/Linvo/).

## Progress

Learning progress and interface language are stored only in the current browser. They do not synchronize between devices. Clearing site data will erase stored progress.
