const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../utils/asyncHandler');
const { subjectToJson, goalToJson, sessionToJson } = require('./mappers');

const router = express.Router();

router.get('/', requireAuth, asyncHandler(async (req, res) => {
  const [[user]] = await pool.query('SELECT * FROM users WHERE id = ?', [req.userId]);
  if (!user) return res.status(401).json({ error: 'Not authenticated' });
  const [subjects] = await pool.query('SELECT * FROM subjects WHERE user_id = ? ORDER BY id', [req.userId]);
  const [goals] = await pool.query('SELECT * FROM goals WHERE user_id = ? ORDER BY id', [req.userId]);
  const [sessions] = await pool.query('SELECT * FROM sessions WHERE user_id = ? ORDER BY id', [req.userId]);

  res.json({
    user: {
      name: user.name,
      email: user.email,
      dailyTarget: user.daily_target,
      dailyPomodoroTarget: user.daily_pomodoro_target,
      dailyCompletedGoalTarget: user.daily_completed_goal_target,
    },
    subjects: subjects.map(subjectToJson),
    goals: goals.map(goalToJson),
    sessions: sessions.map(sessionToJson),
  });
}));

module.exports = router;
