# FocusFlow — Pitch Script

Opening + live demo walkthrough + closing note for presenting FocusFlow.

---

## Part 1 — Opening pitch (~45 sec)

> "Every student knows this moment: you sit down to study, tell yourself you'll stay focused, and twenty minutes later you're checking your phone. The problem was never motivation — it's that nothing around you provides structure. Your subjects are scattered across notebooks and tabs. Your deadlines live in your head. And you have no idea if you're actually making progress.
>
> That's what is built FocusFlow to solve — a study tracking app that brings it all together: organize what you're learning, plan what you'll do, and track every focused minute.


---

## Part 2 — Live demo (2–3 min)

**Login:** `http://localhost:3002` — use `alex@example.com` / `password123`

1. **Landing page** — "This is FocusFlow — a study OS. One place for subjects, goals, and focused time."
2. **Login as alex@example.com / password123** — "Real accounts, real data — nothing mocked."
3. **Dashboard** — Point at each card:
   - "Today's focus vs. my 180-min daily target — the progress bar tells me how much is left."
   - "Streak is computed from actual session history, not fake numbers."
   - Scroll to the **heatmap** — "12 weeks of study activity. You can see momentum at a glance."
   - **Subject health bars** — "Each subject has a health score — logging sessions raises it."
4. **Subjects page** — "Add a subject with an icon and color, edit its health, delete it. If I log a session, this subject's health goes up."
5. **Goals page** — "Goals with due dates, priorities, and estimated time. Toggle one complete and it moves to the completed section."
6. **Timer page** — "A real Pomodoro — 10, 25, or 50 minutes. Start it, and when it finishes it *automatically logs the session*. It even survives a page refresh."
7. **History page** — "Every focused minute is recorded. Filter by subject or date, delete a mis-log, and export to CSV."
8. **Insights page** — "A 7-day chart, total focus time, favorite subject, and consistency score — a clear picture of study rhythm."
9. **Settings** — "Editable daily targets for focus, pomodoros, and goals."
10. **Logout** — "Per-account data, stored in MySQL, behind JWT auth."

---

## Part 3 — Closing note (60–90 sec)

> "What you just saw is the whole loop: students *structure* their work with subjects and goals, *focus* with the timer, and *see progress* instantly. Most study apps just track minutes. FocusFlow closes the feedback loop — you feel your subject health rise, your streak grow, your heatmap fill up. That reinforcement is what keeps people coming back.
>
> It's a fully working MVP — secure auth, per-user MySQL data, no external dependencies. What's next: a true Pomodoro break cycle, date-based health decay, and a mobile experience.
>
> And a quick reflection, because I think it matters. When we set out, we asked ourselves: what would a tool that actually *helps* a student focus look like? The answer we came to was a feedback loop — structure, focus, and visible progress all in one place.
>
> So… what did we ask for, and what did we get? We asked for an app that makes study habits feel tangible — and we got that. A live app where subjects have health, focus time is logged automatically, and momentum is visible in a heatmap. Where it matched our vision: the core loop works — organize, focus, see progress. Where it drifted: we learned that 'study tracker' is easy to build but 'study habit builder' is what people actually need — the habit layer is the harder, more interesting part.
>
> And what do we think happened along the way? We started with features. We ended with a philosophy: *study with intention*. 
>
>
