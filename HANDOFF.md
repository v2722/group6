# FocusFlow — Build & Handoff Notes

## Run the app

This is a static, dependency-free web app. No `npm install`, database, API keys, or build step are required.

From this directory, start a local server:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). Opening `index.html` directly also works in most browsers, but a local server is preferable.

## What works

- Dashboard with daily target progress, study streak, completed sessions, subject health, achievements, activity heatmap, recent activity, and quick actions.
- Subject creation, editing (including health score), and deletion.
- Goal creation, editing, completion toggling, due dates, and deletion.
- Pomodoro timer with 10-, 25-, and 50-minute presets; start, pause, reset, and finish-now. Finished sessions are automatically logged.
- Manual study-session logging and a history view with subject/date filters, deletion, and CSV export.
- Insights page with a seven-day chart, focus totals, consistency, favorite subject, and study-balance summary.
- Editable user name and daily focus target in Settings.
- Subjects support an icon, color, studied-time total, health score, and pending-goal count. Goals support priority, estimated time, due date, and Pending/In progress/Completed states.
- Daily habit targets support focus minutes, Pomodoros, and completed goals.
- All data persists in the browser using `localStorage`, with seeded demo data on first load.
- Responsive layout for desktop and narrow screens.

## Incomplete

- Authentication is represented by a seeded local demo user; there is no registration, login, forgot-password flow, JWT, server session, or real password handling.
- There is no backend/database or multi-user isolation.
- A true Pomodoro break cycle (short/long breaks, skip-break), server-side session start/end timestamps, notifications, dark mode, detailed heatmap subject breakdown, and automated date-based health decay are not implemented.
- Health and badge rules are intentionally lightweight MVP logic, rather than a complete production rules engine.

## Key decisions and assumptions

- **Vanilla HTML/CSS/JavaScript:** the repo contained only a product README, so this avoids adding toolchain/dependency setup and lets the app run immediately.
- **`localStorage` as the data layer:** it makes the required flows demonstrable without a backend. To reset the demo, clear this site’s browser storage (the key is `focusflow-v2`).
- **Timer completion:** a timer records its full selected duration. “Finish now” is a quick way to mark that selected block as completed (for example, 25 minutes for the default preset).
- **Health:** a completed session increases its subject by 5 points; seeded subject scores demonstrate healthy, watch, and neglected states. A production version should run a date-based decay job.
- **Streak:** calculated from the current local date and sessions that have at least one minute. It is derived rather than separately persisted, avoiding stale streak values.

## File map

- `index.html` — app entry point.
- `styles.css` — responsive visual system and components.
- `app.js` — state, UI rendering, persistence, timer, and interactions.
