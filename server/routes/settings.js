const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../utils/asyncHandler');

const router = express.Router();
router.use(requireAuth);

router.put('/', asyncHandler(async (req, res) => {
  const { name, dailyTarget, dailyPomodoroTarget, dailyCompletedGoalTarget } = req.body;
  if (!String(name || '').trim()) return res.status(400).json({ error: 'Name is required.' });
  await pool.query(
    'UPDATE users SET name = ?, daily_target = ?, daily_pomodoro_target = ?, daily_completed_goal_target = ? WHERE id = ?',
    [
      String(name).trim(),
      Number(dailyTarget) || 180,
      Number(dailyPomodoroTarget) || 6,
      Number(dailyCompletedGoalTarget) || 2,
      req.userId,
    ]
  );
  const [[user]] = await pool.query('SELECT * FROM users WHERE id = ?', [req.userId]);
  res.json({
    name: user.name,
    email: user.email,
    dailyTarget: user.daily_target,
    dailyPomodoroTarget: user.daily_pomodoro_target,
    dailyCompletedGoalTarget: user.daily_completed_goal_target,
  });
}));

module.exports = router;
