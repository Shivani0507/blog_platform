const express = require('express');
const { query, queryOne, run } = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/post/:postId', (req, res) => {
  const comments = query(`
    SELECT c.id, c.content, c.parent_id, c.created_at,
           u.id as author_id, u.username as author_name, u.avatar as author_avatar
    FROM comments c JOIN users u ON c.author_id = u.id
    WHERE c.post_id = ? ORDER BY c.created_at ASC
  `, [req.params.postId]);

  const map = {};
  const roots = [];
  comments.forEach(c => { map[c.id] = { ...c, replies: [] }; });
  comments.forEach(c => {
    if (c.parent_id && map[c.parent_id]) {
      map[c.parent_id].replies.push(map[c.id]);
    } else {
      roots.push(map[c.id]);
    }
  });

  res.json(roots);
});

router.post('/post/:postId', authenticate, (req, res) => {
  const { content, parent_id } = req.body;
  if (!content || !content.trim()) return res.status(400).json({ error: 'Comment cannot be empty' });

  const post = queryOne('SELECT id FROM posts WHERE id = ?', [req.params.postId]);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const result = run(
    'INSERT INTO comments (content, post_id, author_id, parent_id) VALUES (?, ?, ?, ?)',
    [content.trim(), req.params.postId, req.user.id, parent_id || null]
  );

  const comment = queryOne(`
    SELECT c.id, c.content, c.parent_id, c.created_at,
           u.id as author_id, u.username as author_name, u.avatar as author_avatar
    FROM comments c JOIN users u ON c.author_id = u.id WHERE c.id = ?
  `, [result.lastInsertRowid]);

  res.status(201).json({ ...comment, replies: [] });
});

router.delete('/:id', authenticate, (req, res) => {
  const comment = queryOne('SELECT * FROM comments WHERE id = ?', [req.params.id]);
  if (!comment) return res.status(404).json({ error: 'Comment not found' });
  if (comment.author_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  run('DELETE FROM comments WHERE id = ?', [req.params.id]);
  res.json({ message: 'Comment deleted' });
});

router.put('/:id', authenticate, (req, res) => {
  const { content } = req.body;
  if (!content || !content.trim()) return res.status(400).json({ error: 'Comment cannot be empty' });

  const comment = queryOne('SELECT * FROM comments WHERE id = ?', [req.params.id]);
  if (!comment) return res.status(404).json({ error: 'Comment not found' });
  if (comment.author_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

  run('UPDATE comments SET content = ? WHERE id = ?', [content.trim(), req.params.id]);
  const updated = queryOne(`
    SELECT c.id, c.content, c.parent_id, c.created_at,
           u.id as author_id, u.username as author_name, u.avatar as author_avatar
    FROM comments c JOIN users u ON c.author_id = u.id WHERE c.id = ?
  `, [req.params.id]);
  res.json(updated);
});

module.exports = router;
