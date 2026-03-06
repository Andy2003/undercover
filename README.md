# Undercover Local (React + TypeScript)

> Note: This project was completely vibe-coded in Codex within 2.5 hours.

A one-device `Undercover` party game built with React + Vite, optimized for mobile and deployable as static files.

UI language is German.

## Current game flow

1. Configure game setup (player count + role counts).
2. Optional: edit word list / blacklist.
3. Name + secret entry round (device passed around):
   - each player enters or picks a saved name,
   - then immediately sees their own secret word/role info.
4. Discussion + voting rounds.
5. Elimination reveal popup (shows eliminated role).
6. If Mr. White is eliminated: final guess with fuzzy matching.
7. Game over screen with role + word recap and quick restart.

## Features

- Roles: `Zivilist`, `Undercover`, `Mr. White`
- Random start player, never Mr. White
- Start player visually highlighted in voting view
- Optional safe re-reveal of own word during round (hidden behind eye button)
- Elimination popup with dramatic reveal text
- Mr. White guess check:
  - case-insensitive
  - fuzzy (Levenshtein-based)
  - German umlaut normalization (`ä/ö/ü/ß`)
- Quick “play again with same names” without re-entering all names

## Word list and blacklist

- Word pairs are stored in browser `localStorage`
- CSV import/export supported
- Used word pairs are automatically marked and persisted as blacklist
- Blacklisted pairs are excluded from future random draws
- Blacklist can be viewed/edited/cleared on word list screen
- Prompt helper includes blacklist context when non-empty

## Persistence

Saved in browser `localStorage`:

- player name library
- custom word pairs
- used word-pair blacklist

## PWA support

- Web App Manifest included
- Service worker included (basic offline shell + static asset caching)
- Installable as standalone app on supported devices/browsers
- Mobile-friendly viewport and safe-area handling

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Deploy the contents of `dist/` to any static host.

## Tech stack

- React 18
- TypeScript
- Vite
- CSS (custom dark mobile-first theme)
