require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./db');

async function seed() {
  const passwordHash = await bcrypt.hash('password123', 10);

  await pool.query('DELETE FROM sessions');
  await pool.query('DELETE FROM goals');
  await pool.query('DELETE FROM subjects');
  await pool.query('DELETE FROM users');
  await pool.query('ALTER TABLE users AUTO_INCREMENT = 1');
  await pool.query('ALTER TABLE subjects AUTO_INCREMENT = 1');
  await pool.query('ALTER TABLE goals AUTO_INCREMENT = 1');
  await pool.query('ALTER TABLE sessions AUTO_INCREMENT = 1');

  const users = [
    { name: 'Alex Johnson', email: 'alex@example.com' },
    { name: 'Sam Chen', email: 'sam@example.com' },
  ];

  const subjectRows = [];
  for (const u of users) {
    const [r] = await pool.query(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [u.name, u.email, passwordHash]
    );
    u.id = r.insertId;

    await pool.query(
      'INSERT INTO subjects (user_id, name, icon, color, health) VALUES (?, ?, ?, ?, ?)',
      [u.id, 'General', '📚', '#6651db', 50]
    );
  }

  const alex = users[0];
  const sam = users[1];

  const alexSubjects = [
    { name: 'Mathematics', icon: '📐', color: '#3b82f6', health: 75 },
    { name: 'Physics', icon: '🧪', color: '#ef4444', health: 40 },
    { name: 'English', icon: '📖', color: '#10b981', health: 85 },
  ];
  for (const s of alexSubjects) {
    const [r] = await pool.query(
      'INSERT INTO subjects (user_id, name, icon, color, health) VALUES (?, ?, ?, ?, ?)',
      [alex.id, s.name, s.icon, s.color, s.health]
    );
    subjectRows.push({ userId: alex.id, id: r.insertId, name: s.name });
  }

  const samSubjects = [
    { name: 'Biology', icon: '🧬', color: '#a855f7', health: 60 },
    { name: 'History', icon: '📜', color: '#f59e0b', health: 30 },
  ];
  for (const s of samSubjects) {
    const [r] = await pool.query(
      'INSERT INTO subjects (user_id, name, icon, color, health) VALUES (?, ?, ?, ?, ?)',
      [sam.id, s.name, s.icon, s.color, s.health]
    );
    subjectRows.push({ userId: sam.id, id: r.insertId, name: s.name });
  }

  const byName = (userId, name) => subjectRows.find(s => s.userId === userId && s.name === name).id;

  const goals = [
    { userId: alex.id, subject: 'Mathematics', title: 'Complete Chapter 5 exercises', description: 'Algebra problems 1-20', due: '2026-08-15', priority: 'Medium', minutes: 45, status: 'Pending' },
    { userId: alex.id, subject: 'Mathematics', title: 'Review calculus notes', description: 'Derivatives and integrals', due: '2026-08-05', priority: 'High', minutes: 30, status: 'In progress' },
    { userId: alex.id, subject: 'Mathematics', title: 'Past paper 2019', description: 'Under timed conditions', due: '2026-07-20', priority: 'High', minutes: 120, status: 'Completed', done: true },
    { userId: alex.id, subject: 'Physics', title: 'Finish lab report', description: 'Kinematics experiment', due: '2026-08-10', priority: 'High', minutes: 60, status: 'In progress' },
    { userId: alex.id, subject: 'Physics', title: 'Read Chapter 12', description: 'Thermodynamics basics', due: '2026-08-20', priority: 'Low', minutes: 25, status: 'Pending' },
    { userId: alex.id, subject: 'English', title: 'Essay on Romeo and Juliet', description: '800 words', due: '2026-08-01', priority: 'Medium', minutes: 90, status: 'Pending' },
    { userId: sam.id, subject: 'Biology', title: 'Memorize cell organelles', description: 'Flashcards', due: '2026-08-12', priority: 'Medium', minutes: 40, status: 'In progress' },
    { userId: sam.id, subject: 'Biology', title: 'Lab practical prep', description: 'Microscopy techniques', due: '2026-08-18', priority: 'High', minutes: 75, status: 'Pending' },
    { userId: sam.id, subject: 'History', title: 'Timeline of WWII', description: '1919-1945 events', due: '2026-07-25', priority: 'High', minutes: 50, status: 'Completed', done: true },
    { userId: sam.id, subject: 'History', title: 'Essay on Cold War', description: 'Causes and effects', due: '2026-08-25', priority: 'Medium', minutes: 80, status: 'Pending' },
  ];

  for (const g of goals) {
    await pool.query(
      `INSERT INTO goals (subject_id, user_id, title, description, due_date, priority, estimated_minutes, status, done)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [byName(g.userId, g.subject), g.userId, g.title, g.description, g.due, g.priority, g.minutes, g.status, g.done || false]
    );
  }

  const sessions = [
    { userId: alex.id, subject: 'Mathematics', duration: 50, date: '2026-07-30', note: 'Practice derivatives' },
    { userId: alex.id, subject: 'Mathematics', duration: 25, date: '2026-07-30', note: 'Quick review' },
    { userId: alex.id, subject: 'Physics', duration: 45, date: '2026-07-29', note: 'Lab work' },
    { userId: alex.id, subject: 'English', duration: 30, date: '2026-07-28', note: 'Reading' },
    { userId: alex.id, subject: 'Mathematics', duration: 60, date: '2026-07-27', note: 'Past paper' },
    { userId: alex.id, subject: 'Physics', duration: 25, date: '2026-07-26', note: 'Thermo reading' },
    { userId: alex.id, subject: 'English', duration: 40, date: '2026-07-26', note: 'Essay outline' },
    { userId: sam.id, subject: 'Biology', duration: 35, date: '2026-07-30', note: 'Flashcards' },
    { userId: sam.id, subject: 'Biology', duration: 50, date: '2026-07-29', note: 'Lab prep' },
    { userId: sam.id, subject: 'History', duration: 60, date: '2026-07-28', note: 'Timeline research' },
    { userId: sam.id, subject: 'History', duration: 25, date: '2026-07-27', note: 'Note taking' },
    { userId: sam.id, subject: 'Biology', duration: 45, date: '2026-07-26', note: 'Microscopy practice' },
  ];

  for (const s of sessions) {
    await pool.query(
      'INSERT INTO sessions (subject_id, user_id, duration, date, note) VALUES (?, ?, ?, ?, ?)',
      [byName(s.userId, s.subject), s.userId, s.duration, s.date, s.note]
    );
  }

  console.log('Seed complete: 2 users, 8 subjects, 10 goals, 12 sessions');
  console.log('Login: alex@example.com / password123, sam@example.com / password123');
}

seed()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
