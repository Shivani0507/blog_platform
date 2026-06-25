const express = require('express');
const { query, queryOne, run } = require('../db');
const { authenticate, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/author/:userId', (req, res) => {
  const posts = query(`
    SELECT p.id, p.title, p.excerpt, p.cover_image, p.tags, p.views, p.created_at,
           u.id as author_id, u.username as author_name, u.avatar as author_avatar,
           (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) as comment_count,
           (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) as like_count
    FROM posts p JOIN users u ON p.author_id = u.id
    WHERE p.author_id = ? AND p.published = 1
    ORDER BY p.created_at DESC
  `, [req.params.userId]);
  res.json(posts);
});

router.get('/', optionalAuth, (req, res) => {
  const { page = 1, limit = 10, search = '' } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  let where = 'WHERE p.published = 1';
  const params = [];

  if (search) {
    where += ' AND (p.title LIKE ? OR p.content LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  const posts = query(`
    SELECT p.id, p.title, p.excerpt, p.cover_image, p.tags, p.views, p.created_at, p.updated_at,
           u.id as author_id, u.username as author_name, u.avatar as author_avatar,
           (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) as comment_count,
           (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) as like_count
    FROM posts p JOIN users u ON p.author_id = u.id
    ${where}
    ORDER BY p.created_at DESC
    LIMIT ? OFFSET ?
  `, [...params, parseInt(limit), offset]);

  const total = queryOne(`SELECT COUNT(*) as count FROM posts p ${where}`, params);
  const totalCount = total ? total.count : 0;

  res.json({ posts, total: totalCount, page: parseInt(page), pages: Math.ceil(totalCount / parseInt(limit)) });
});

router.get('/:id', optionalAuth, (req, res) => {
  const post = queryOne(`
    SELECT p.*, u.username as author_name, u.avatar as author_avatar, u.bio as author_bio,
           (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) as like_count
    FROM posts p JOIN users u ON p.author_id = u.id
    WHERE p.id = ?
  `, [req.params.id]);

  if (!post) return res.status(404).json({ error: 'Post not found' });

  run('UPDATE posts SET views = views + 1 WHERE id = ?', [req.params.id]);

  let liked = false;
  if (req.user) {
    const like = queryOne('SELECT id FROM likes WHERE post_id = ? AND user_id = ?', [req.params.id, req.user.id]);
    liked = !!like;
  }

  res.json({ ...post, liked });
});

router.post('/', authenticate, (req, res) => {
  const { title, content, excerpt, cover_image, tags } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'Title and content required' });

  const auto_excerpt = excerpt || content.replace(/<[^>]*>/g, '').slice(0, 200) + '...';
  const result = run(
    'INSERT INTO posts (title, content, excerpt, cover_image, tags, author_id) VALUES (?, ?, ?, ?, ?, ?)',
    [title, content, auto_excerpt, cover_image || '', tags || '', req.user.id]
  );

  const post = queryOne(`
    SELECT p.*, u.username as author_name, u.avatar as author_avatar
    FROM posts p JOIN users u ON p.author_id = u.id WHERE p.id = ?
  `, [result.lastInsertRowid]);
  res.status(201).json(post);
});

router.put('/:id', authenticate, (req, res) => {
  const post = queryOne('SELECT * FROM posts WHERE id = ?', [req.params.id]);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (post.author_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

  const { title, content, excerpt, cover_image, tags } = req.body;
  const newContent = content || post.content;
  const auto_excerpt = excerpt || newContent.replace(/<[^>]*>/g, '').slice(0, 200) + '...';

  run(`UPDATE posts SET title = ?, content = ?, excerpt = ?, cover_image = ?, tags = ?, updated_at = datetime('now') WHERE id = ?`,
    [title || post.title, newContent, auto_excerpt, cover_image ?? post.cover_image, tags ?? post.tags, req.params.id]);

  const updated = queryOne(`SELECT p.*, u.username as author_name, u.avatar as author_avatar FROM posts p JOIN users u ON p.author_id = u.id WHERE p.id = ?`, [req.params.id]);
  res.json(updated);
});

router.delete('/:id', authenticate, (req, res) => {
  const post = queryOne('SELECT * FROM posts WHERE id = ?', [req.params.id]);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (post.author_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  run('DELETE FROM posts WHERE id = ?', [req.params.id]);
  res.json({ message: 'Post deleted' });
});

router.post('/:id/like', authenticate, (req, res) => {
  const post = queryOne('SELECT id FROM posts WHERE id = ?', [req.params.id]);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const existing = queryOne('SELECT id FROM likes WHERE post_id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (existing) {
    run('DELETE FROM likes WHERE post_id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ liked: false });
  } else {
    run('INSERT INTO likes (post_id, user_id) VALUES (?, ?)', [req.params.id, req.user.id]);
    res.json({ liked: true });
  }
});

module.exports = router;
