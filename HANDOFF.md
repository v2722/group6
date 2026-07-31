# FocusFlow — Build & Handoff Notes

## Run the app

FocusFlow is a Node.js + Express API backed by MySQL. The frontend (`index.html`/`app.js`/`styles.css`) is served by the same Express server — there is only one process and one port.

**One-time setup:**

1. Create the database and tables. With MySQL running locally, run the script from a terminal:
   ```bash
   mysql -u root -p < server/schema.sql
   ```
   This creates the `focusflow` database and the `users`, `subjects`, `goals`, and `sessions` tables (safe to re-run — uses `IF NOT EXISTS`).
2. Copy `server/.env.example` to `server/.env` and fill in your MySQL host/user/password and a random `JWT_SECRET` (used to sign login sessions — any long random string works).

**Every time:**

```bash
cd server
npm install
npm start
```

Then open [http://localhost:3000](http://localhost:3000). Register an account (or log in) — each account gets its own data.

## What works

- Full authentication: register, login, logout, and persistent sessions via a JWT stored in an httpOnly cookie. Passwords are hashed with bcrypt.
- Dashboard with daily target progress, study streak, completed sessions, subject health, achievements, activity heatmap, recent activity, and quick actions.
- Subject creation, editing (including health score), and deletion.
- Goal creation, editing, completion toggling, due dates, priorities, estimated time, and deletion.
- Pomodoro timer with 10-, 25-, and 50-minute presets; start, pause, reset, and finish-now. Finished sessions are automatically logged.
- Manual study-session logging and a history view with subject/date filters, deletion, and CSV export.
- Insights page with a seven-day chart, focus totals, consistency, favorite subject, and study-balance summary.
- Editable user name and daily focus/pomodoro/goal targets in Settings.
- All data is stored per-account in MySQL. New users start with a default "General" subject.
- Responsive layout for desktop and narrow screens.

## Incomplete / known limitations

- A true Pomodoro break cycle (short/long breaks, skip-break) and server-side session start/end timestamps are not implemented.
- Achievements are limited to three MVP badges; subject health decays only when a session is logged or deleted (no date-based decay job yet).
- There is no "completed on" timestamp for goals, so "completed today" tracking is not available.
- No password reset / email verification flow.
- Health and badge rules are intentionally lightweight MVP logic, rather than a complete production rules engine.

## Key decisions and assumptions

- **Vanilla HTML/CSS/JavaScript:** the repo originally contained only a product README, so the frontend avoids any toolchain/dependency setup and runs immediately.
- **MySQL as the single data layer:** each registered user's subjects, goals, and sessions live in `focusflow`. To reset your data, delete the account rows or re-run `schema.sql`.
- **Timer completion:** a timer records its full selected duration. "Finish now" is a quick way to mark that selected block as completed (for example, 25 minutes for the default preset).
- **Health:** a completed session increases its subject by 5 points; deleting a session decreases it by 5. A production version should run a date-based decay job.
- **Streak:** calculated from the current local date and sessions that have at least one minute. It is derived rather than separately persisted, avoiding stale streak values.
- **Dates:** stored as MySQL `DATE` and returned as `YYYY-MM-DD` strings (`dateStrings: true`), so no timezone shifting occurs between client and server.

## File map

- `index.html` — app entry point.
- `styles.css` — responsive visual system and components.
- `app.js` — state, UI rendering, API calls, timer, and interactions.
- `server/index.js` — Express app: API routes, static file serving, error handler.
- `server/db.js` — MySQL connection pool (mysql2).
- `server/schema.sql` — database and table definitions.
- `server/middleware/auth.js` — JWT cookie authentication.
- `server/routes/` — `auth`, `bootstrap`, `subjects`, `goals`, `sessions`, `settings`, and `mappers`.
