# FocusFlow

# Phase 1 – Product Definition

## Vision

**FocusFlow** is a web application designed for students who want to build consistent study habits, stay organized, and improve productivity. It combines study planning, subject management, goal tracking, an integrated Pomodoro timer, and progress analytics into one platform. Unlike traditional study trackers that only record study hours, FocusFlow motivates students through **study streaks, achievement badges, subject health monitoring, and a GitHub-style study heatmap**, making studying engaging and rewarding.

**This is a success if a user can consistently achieve their daily study goals, maintain long study streaks, and clearly understand their learning progress through visual insights.**
<img width="1536" height="1024" alt="INsCAK" src="https://github.com/user-attachments/assets/4e8dd6ad-70af-4464-a499-5cbfb048067e" />

---
# Phase 1 — Product Definition
*Day 1*

**You are a product team.** Working in your pair, you're going to invent a web application and define it well enough that a competent development team could build it.

You pick the product. Anything goes, as long as it's:

- a **web app** in the same recommended stack as the group project (runs in a browser),
- **realistic to build** — two developers should be able to build a meaningful version of it in about 1.5 day,
- **self-contained** — no paid services, special hardware, or data you don't actually have.

Stuck for an idea? A sheep breeding tracker, a health tracker, a small event RSVP tool, a puppy adoption center, a flashcard trainer, a "what should we watch tonight" group vote.

---

## What you'll hand over

By the end of the afternoon, you have created complete **product brief**. Include:

**1. Vision — one paragraph.**
What is this, who is it for, and why would they use it instead of doing nothing? Somewhere in it, finish this sentence: *"This is a success if a user can ______."*

**2. Users.**
Two or three user personas, a couple of lines each. Who are they, what do they want, how tech savvy are they? Etc

**3. User stories with acceptance criteria on Github Project Board.**
Use this format, and write 10–15 of them, **ordered by priority**:
> As a **[user]**, I want **[capability]**, so that **[benefit]**.
> **Done when:** three to five concrete, checkable conditions.

**4. Scope.**
Split your stories into **Must-have (MVP)** and **Nice-to-have**. Then list your **non-goals** — things you are deliberately *not* building. 

**5. Key screens / mockups.**
Low-fidelity is fine: paper, a whiteboard photo, boxes and arrows, Figma — whatever. Show the main screens and how a user moves between them.

**6. Data & rules.**
What are the core "things" in the app (a task, a recipe, a vote…) and their important fields? Any rules that aren't obvious? ("A user can only vote once." "A title is required.")


---

## About the implementation

Describe **what** the product does and **why** — not **how** to build it.

---

## Checkpoint — the 3-minute pitch

Right before the afternoon ends, each pair pitches their product to the class room.

- **3 minutes. Hard stop.** A timer runs. At 3:00 you're cut off mid-sentence — plan for it.
- Cover: what it is, who it's for, and the top two or three things it *must* do. Skip the backstory.
- This is deliberate practice at being concise under a real constraint. 
- Don't use slides, show us your output.

**Save your brief in a github repo with a project board connected to it. Hand your finished brief to your instructor at the end of the day, it should be a public github link.**

# Users

## Persona 1 – College Student
- Studies multiple subjects every semester.
- Wants to stay consistent and avoid last-minute studying.
- Uses a laptop regularly.
- Needs an easy way to organize study plans.

## Persona 2 – Competitive Exam Aspirant
- Preparing for exams like GATE, UPSC, CAT, GRE, etc.
- Studies for long hours every day.
- Wants to track productivity and identify neglected subjects.
- Interested in maintaining study streaks.

## Persona 3 – Self Learner
- Learning programming or online courses.
- Wants motivation to continue learning.
- Moderate technical knowledge.
- Interested in visual progress tracking and achievements.

---

# User Stories (Priority Order)

## 1. User Registration
**As a new user, I want to create an account so that my study information is securely stored.**

**Done when**
- User registers using name, email, and password.
- Email must be unique.
- Password is securely stored.
- User is redirected to login.

## 2. Login
**As a registered user, I want to log in so that I can access my study dashboard.**

**Done when**
- Valid credentials log the user in.
- Invalid credentials display an error.
- User session persists until logout.
- Logout option is available.

## 3. Manage Subjects
**As a student, I want to create, edit, and delete subjects so that my studies are organized.**

**Done when**
- Subject name is required.
- Subject can be edited.
- Subject can be deleted.
- User sees all created subjects.

## 4. Manage Study Goals
**As a student, I want to create study goals for each subject so that I know what to complete.**

**Done when**
- Goal title is mandatory.
- Goal belongs to one subject.
- Goal can be edited.
- Goal can be marked complete.

## 5. Pomodoro Timer
**As a student, I want to use a Pomodoro timer so that I can stay focused while studying.**

**Done when**
- Timer can start.
- Timer can pause.
- Timer can reset.
- Completed sessions are recorded.

## 6. Automatic Study Session Logging
**As a student, I want completed Pomodoro sessions to be logged automatically so that I don't have to record study hours manually.**

**Done when**
- Study duration is stored.
- Date is stored.
- Subject is stored.
- Session appears in study history.

## 7. Dashboard
**As a student, I want to view my study dashboard so that I know my daily progress.**

**Done when**
- Dashboard shows today's study hours.
- Remaining daily goal is displayed.
- Completed Pomodoro sessions are shown.
- Upcoming goals are displayed.

## 8. Study History
**As a student, I want to view previous study sessions so that I can analyze my progress.**

**Done when**
- Sessions are listed chronologically.
- Subject is displayed.
- Study duration is displayed.
- Sessions can be filtered by subject.

## 9. Daily Study Goal
**As a student, I want to set a daily study target so that I stay disciplined.**

**Done when**
- Daily target can be set.
- Progress bar updates automatically.
- Target completion percentage is shown.
- Goal can be edited.

## 10. Study Heatmap
- Calendar displays study activity.
- More study time results in darker colors.
- Hovering shows study hours.
- Empty days are clearly visible.

## 11. Study Streak
- Current streak is displayed.
- Longest streak is stored.
- Missing a study day resets the streak.
- Streak updates automatically.

## 12. Achievement Badges
- Badge unlock conditions are checked automatically.
- Earned badges appear on the dashboard.
- Locked badges remain visible.
- Badge descriptions are displayed.

Example badges:
- First Study Session
- 5-Day Streak
- 25 Pomodoro Sessions
- 100 Study Hours
- Goal Crusher

## 13. Subject Health
- Every subject has a health percentage.
- Health decreases if the subject is not studied.
- Health improves after study sessions.
- Dashboard highlights unhealthy subjects.

## 14. Weekly Statistics *(Nice-to-have)*

## 15. Dark Mode *(Nice-to-have)*

---

# Scope

## Must Have (MVP)
- User Authentication
- Subject Management
- Study Goal Management
- Pomodoro Timer
- Automatic Study Session Logging
- Dashboard
- Study History
- Daily Study Target
- Study Heatmap
- Study Streak
- Achievement Badges
- Subject Health

## Nice-to-have
- Weekly Analytics
- Dark Mode
- Notifications
- Notes
- Export Progress Report

## Non-goals
- AI study recommendations
- Chat or messaging
- Group study rooms
- Video conferencing
- Mobile application
- Online course integration
- Calendar synchronization
- Flashcard generation
- Cloud backup outside the application

---

# Key Screens

## Landing Page
```text
+---------------------------------------------------+
|                   FocusFlow                       |
|                                                   |
|  Stay Consistent. Study Smarter.                  |
|                                                   |
|          [ Login ]    [ Register ]                |
+---------------------------------------------------+
```

## Dashboard
```text
Today's Goal: 3 hrs
Progress: ████████░░ 67%

🔥 Current Streak : 8 Days
🏆 Badges : 🥇🥈🎯

Subject Health
Math        95%
Physics     60%
Chemistry   30%

[Start Pomodoro]

Study Heatmap
🟩🟩⬜🟨🟧🟥🟩🟩
```

Navigation:
```
Landing
   ↓
Login/Register
   ↓
Dashboard
 ├── Subjects
 ├── Goals
 ├── Pomodoro
 ├── Study History
 └── Statistics
```

---

# Data Model

## User
- user_id
- name
- email
- password

## Subject
- subject_id
- user_id
- name
- health_score

## Study Goal
- goal_id
- subject_id
- title
- description
- status

## Study Session
- session_id
- subject_id
- duration
- date
- completed

## Pomodoro Session
- pomodoro_id
- session_id
- work_duration
- break_duration
- completed

## Badge
- badge_id
- badge_name
- description
- unlocked

## Daily Goal
- goal_id
- target_minutes
- achieved_minutes
- date

---

# Business Rules

- Users must register before accessing the application.
- Users can only access their own data.
- Every study goal belongs to exactly one subject.
- A study session is created only after a completed Pomodoro session.
- Study streak increases only if at least one study session is completed that day.
- Missing one day resets the current streak but preserves the longest streak.
- Subject health ranges from 0–100%.
- Subject health decreases when neglected and increases after studying.
- Achievement badges unlock automatically.
- The study heatmap updates after every completed study session.

---
