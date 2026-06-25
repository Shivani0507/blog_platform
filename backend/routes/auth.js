const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query, queryOne, run } = require('../db');
const { authenticate, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

router.post('/register', (req, res) => {
  const { username, email, password, bio } = req.body;
  if (!username || !email || !password) return res.status(400).json({ error: 'All fields required' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

  const existing = queryOne('SELECT id FROM users WHERE email = ? OR username = ?', [email, username]);
  if (existing) return res.status(409).json({ error: 'Username or email already taken' });

  const hashed = bcrypt.hashSync(password, 10);
  const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=6366f1&color=fff&bold=true`;

  const result = run('INSERT INTO users (username, email, password, avatar, bio) VALUES (?, ?, ?, ?, ?)',
    [username, email, hashed, avatar, bio || '']);

  const token = jwt.sign({ id: result.lastInsertRowid, username, email }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user: { id: result.lastInsertRowid, username, email, avatar, bio: bio || '' } });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

  const user = queryOne('SELECT * FROM users WHERE email = ?', [email]);
  if (!user || !bcrypt.compareSync(password, user.password))
    return res.status(401).json({ error: 'Invalid email or password' });

  const token = jwt.sign({ id: user.id, username: user.username, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, username: user.username, email: user.email, avatar: user.avatar, bio: user.bio } });
});

router.get('/me', authenticate, (req, res) => {
  const user = queryOne('SELECT id, username, email, avatar, bio, created_at FROM users WHERE id = ?', [req.user.id]);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

router.put('/me', authenticate, (req, res) => {
  const { bio, avatar } = req.body;
  run('UPDATE users SET bio = ?, avatar = ? WHERE id = ?', [bio || '', avatar || '', req.user.id]);
  const user = queryOne('SELECT id, username, email, avatar, bio FROM users WHERE id = ?', [req.user.id]);
  res.json(user);
});

router.get('/user/:id', (req, res) => {
  const user = queryOne('SELECT id, username, avatar, bio, created_at FROM users WHERE id = ?', [req.params.id]);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const pc = queryOne('SELECT COUNT(*) as count FROM posts WHERE author_id = ?', [req.params.id]);
  res.json({ ...user, postCount: pc ? pc.count : 0 });
});

module.exports = router;
