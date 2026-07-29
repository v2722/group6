# FocusFlow

# Phase 1 – Product Definition

## Vision

**FocusFlow** is a web application designed for students who want to build consistent study habits, stay organized, and improve productivity. It combines study planning, subject management, goal tracking, an integrated Pomodoro timer, and progress analytics into one platform. Unlike traditional study trackers that only record study hours, FocusFlow motivates students through **study streaks, achievement badges, subject health monitoring, and a GitHub-style study heatmap**, making studying engaging and rewarding.

**This is a success if a user can consistently achieve their daily study goals, maintain long study streaks, and clearly understand their learning progress through visual insights.**
<img width="1536" height="1024" alt="INsCAK" src="https://github.com/user-attachments/assets/4e8dd6ad-70af-4464-a499-5cbfb048067e" />

---

---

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


# 🎯 **FocusFlow — Project Board**

## 🚀 **1. Core Features**
- Landing Page (Register, Login, About)
- Authentication System (Register, Login, Logout)
- User Dashboard (Central Hub)
- Subjects Management
- Study Goals Module
- Pomodoro Timer Integration
- Study History Viewer
- Statistics & Analytics
- User Profile

---

## ⚙️ **2. Backend & Logic**
- Database Schema (Users, Subjects, Goals, Sessions)
- Study Session Logging
- Progress Processing Engine  
  - Daily Goal Progress  
  - Study Streak Calculation  
  - Subject Health Calculation  
  - Achievement Badge Engine  
  - Heatmap Generator  
  - Weekly Stats & Analytics  

---

## 🎨 **3. UI/UX**
- Dashboard Layout & Widgets
- Heatmap Visualization
- Progress Charts & Graphs
- Badge Display System
- Pomodoro Timer UI
- Responsive Design

---

## 🧪 **4. Testing**
- Unit Tests (Backend Logic)
- Integration Tests (Session Logging, Goal Tracking)
- UI Testing (Dashboard, Timer)
- Performance Testing (Analytics Engine)

---

## 📦 **5. Deployment**
- Hosting Setup (Frontend + Backend)
- Database Deployment
- Environment Variables & Config
- Version Control (GitHub)
- CI/CD (Optional)

---

## 📘 **6. Documentation**
- README Overview
- System Flowchart
- Architecture Diagram
- API Endpoints
- User Guide

---

## 🏆 **7. Success Criteria**
- Users consistently achieve daily study goals  
- Long study streaks maintained  
- Clear visual insights into progress  
- Engaging experience through badges & heatmap  

---

If you want, I can also create:

📌 A **Kanban-style board** (To‑Do / In‑Progress / Done)  
📌 A **GitHub Project Board layout**  
📌 A **timeline / roadmap version**  
📌 A **team‑based task breakdown**  

Just tell me the format you prefer.
