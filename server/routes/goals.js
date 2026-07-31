const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../utils/asyncHandler');
const { goalToJson } = require('./mappers');

const router = express.Router();
router.use(requireAuth);

async function ownsSubject(userId, subjectId) {
  const [[row]] = await pool.query('SELECT id FROM subjects WHERE id = ? AND user_id = ?', [subjectId, userId]);
  return !!row;
}

const isDateKey = value => /^\d{4}-\d{2}-\d{2}$/.test(value);

router.post('/', asyncHandler(async (req, res) => {
  const { subjectId, title, description, dueDate, priority, estimatedMinutes, status, done } = req.body;
  if (!String(title || '').trim()) return res.status(400).json({ error: 'Goal title is required.' });
  if (dueDate && !isDateKey(String(dueDate))) return res.status(400).json({ error: 'Invalid due date.' });
  if (!(await ownsSubject(req.userId, subjectId))) return res.status(400).json({ error: 'Invalid subject.' });

  const [result] = await pool.query(
    `INSERT INTO goals (subject_id, user_id, title, description, due_date, priority, estimated_minutes, status, done)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      subjectId, req.userId, String(title).trim(), description || null, dueDate || null,
      priority || 'Medium', Number(estimatedMinutes) || 25, status || 'Pending', !!done,
    ]
  );
  const [[row]] = await pool.query('SELECT * FROM goals WHERE id = ?', [result.insertId]);
  res.status(201).json(goalToJson(row));
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const [[existing]] = await pool.query('SELECT * FROM goals WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
  if (!existing) return res.status(404).json({ error: 'Goal not found.' });
  const { subjectId, title, description, dueDate, priority, estimatedMinutes, status, done } = req.body;
  if (!String(title || '').trim()) return res.status(400).json({ error: 'Goal title is required.' });
  if (dueDate && !isDateKey(String(dueDate))) return res.status(400).json({ error: 'Invalid due date.' });
  if (!(await ownsSubject(req.userId, subjectId))) return res.status(400).json({ error: 'Invalid subject.' });

  await pool.query(
    `UPDATE goals SET subject_id = ?, title = ?, description = ?, due_date = ?, priority = ?, estimated_minutes = ?, status = ?, done = ?
     WHERE id = ?`,
    [
      subjectId, String(title).trim(), description || null, dueDate || null,
      priority || 'Medium', Number(estimatedMinutes) || 25, status || 'Pending', !!done, req.params.id,
    ]
  );
  const [[row]] = await pool.query('SELECT * FROM goals WHERE id = ?', [req.params.id]);
  res.json(goalToJson(row));
}));

router.patch('/:id/toggle', asyncHandler(async (req, res) => {
  const [[existing]] = await pool.query('SELECT * FROM goals WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
  if (!existing) return res.status(404).json({ error: 'Goal not found.' });
  const done = !existing.done;
  const status = done ? 'Completed' : 'Pending';
  await pool.query('UPDATE goals SET done = ?, status = ? WHERE id = ?', [done, status, req.params.id]);
  const [[row]] = await pool.query('SELECT * FROM goals WHERE id = ?', [req.params.id]);
  res.json(goalToJson(row));
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const [[existing]] = await pool.query('SELECT * FROM goals WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
  if (!existing) return res.status(404).json({ error: 'Goal not found.' });
  await pool.query('DELETE FROM goals WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
}));

module.exports = router;
