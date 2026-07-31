const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../utils/asyncHandler');
const { subjectToJson } = require('./mappers');

const router = express.Router();
router.use(requireAuth);

router.post('/', asyncHandler(async (req, res) => {
  const { name, icon, color, health } = req.body;
  if (!String(name || '').trim()) return res.status(400).json({ error: 'Subject name is required.' });
  const [result] = await pool.query(
    'INSERT INTO subjects (user_id, name, icon, color, health) VALUES (?, ?, ?, ?, ?)',
    [req.userId, String(name).trim(), icon || '📚', color || '#6651db', Math.max(0, Math.min(100, Number(health) || 50))]
  );
  const [[row]] = await pool.query('SELECT * FROM subjects WHERE id = ?', [result.insertId]);
  res.status(201).json(subjectToJson(row));
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const [[existing]] = await pool.query('SELECT * FROM subjects WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
  if (!existing) return res.status(404).json({ error: 'Subject not found.' });
  const { name, icon, color, health } = req.body;
  if (!String(name || '').trim()) return res.status(400).json({ error: 'Subject name is required.' });
  const newHealth = health === undefined || health === null || health === ''
    ? existing.health
    : Math.max(0, Math.min(100, Number(health)));
  await pool.query(
    'UPDATE subjects SET name = ?, icon = ?, color = ?, health = ? WHERE id = ?',
    [String(name).trim(), icon || '📚', color || '#6651db', newHealth, req.params.id]
  );
  const [[row]] = await pool.query('SELECT * FROM subjects WHERE id = ?', [req.params.id]);
  res.json(subjectToJson(row));
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const [[existing]] = await pool.query('SELECT * FROM subjects WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
  if (!existing) return res.status(404).json({ error: 'Subject not found.' });
  const [[{ count }]] = await pool.query('SELECT COUNT(*) AS count FROM subjects WHERE user_id = ?', [req.userId]);
  if (count <= 1) return res.status(400).json({ error: 'Keep at least one subject.' });
  await pool.query('DELETE FROM subjects WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
}));

module.exports = router;
