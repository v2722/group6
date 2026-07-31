const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../utils/asyncHandler');
const { sessionToJson, subjectToJson } = require('./mappers');

const router = express.Router();
router.use(requireAuth);

const localDate = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const isDateKey = value => /^\d{4}-\d{2}-\d{2}$/.test(value);

router.post('/', asyncHandler(async (req, res) => {
  const { subjectId, duration, note } = req.body;
  let { date } = req.body;
  const minutes = Number(duration);
  if (!minutes || minutes < 1) return res.status(400).json({ error: 'Duration must be at least 1 minute.' });
  if (date && !isDateKey(String(date))) return res.status(400).json({ error: 'Invalid date.' });
  if (!date) date = localDate();
  const [[subject]] = await pool.query('SELECT * FROM subjects WHERE id = ? AND user_id = ?', [subjectId, req.userId]);
  if (!subject) return res.status(400).json({ error: 'Invalid subject.' });

  const [result] = await pool.query(
    'INSERT INTO sessions (subject_id, user_id, duration, date, note) VALUES (?, ?, ?, ?, ?)',
    [subjectId, req.userId, minutes, date, note || null]
  );
  const newHealth = Math.min(100, subject.health + 5);
  await pool.query('UPDATE subjects SET health = ? WHERE id = ?', [newHealth, subjectId]);

  const [[sessionRow]] = await pool.query('SELECT * FROM sessions WHERE id = ?', [result.insertId]);
  const [[subjectRow]] = await pool.query('SELECT * FROM subjects WHERE id = ?', [subjectId]);
  res.status(201).json({ session: sessionToJson(sessionRow), subject: subjectToJson(subjectRow) });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const [[existing]] = await pool.query('SELECT * FROM sessions WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
  if (!existing) return res.status(404).json({ error: 'Session not found.' });
  await pool.query('DELETE FROM sessions WHERE id = ?', [req.params.id]);
  const [[subject]] = await pool.query('SELECT * FROM subjects WHERE id = ? AND user_id = ?', [existing.subject_id, req.userId]);
  if (subject) {
    const newHealth = Math.max(0, subject.health - 5);
    await pool.query('UPDATE subjects SET health = ? WHERE id = ?', [newHealth, subject.id]);
  }
  res.json({ ok: true });
}));

module.exports = router;
