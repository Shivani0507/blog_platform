import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getPost, deletePost, likePost, getComments, createComment, deleteComment, editComment } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow, format } from 'date-fns';
import toast from 'react-hot-toast';

function CommentItem({ comment, user, postAuthorId, onDelete, onReply, onEdit }) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);

  const handleReply = async () => {
    if (!replyText.trim()) return;
    await onReply(comment.id, replyText);
    setReplyText('');
    setReplyOpen(false);
  };

  const handleEdit = async () => {
    if (!editText.trim()) return;
    await onEdit(comment.id, editText);
    setEditing(false);
  };

  return (
    <div className="comment">
      <img src={comment.author_avatar} alt={comment.author_name} className="comment-avatar" />
      <div className="comment-bubble">
        <div className="comment-header">
          <Link to={`/profile/${comment.author_id}`} className="comment-author">{comment.author_name}</Link>
          <span className="comment-date">{formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}</span>
        </div>
        {editing ? (
          <div className="reply-form">
            <textarea className="reply-textarea" value={editText} onChange={e => setEditText(e.target.value)} />
            <div className="reply-actions">
              <button className="reply-submit" onClick={handleEdit}>Save</button>
              <button className="reply-cancel" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </div>
        ) : (
          <p className="comment-text">{comment.content}</p>
        )}
        <div className="comment-actions">
          {user && (
            <button className="comment-action-btn" onClick={() => setReplyOpen(!replyOpen)}>↩ Reply</button>
          )}
          {user && user.id === comment.author_id && !editing && (
            <button className="comment-action-btn" onClick={() => setEditing(true)}>Edit</button>
          )}
          {user && (user.id === comment.author_id || user.id === postAuthorId) && (
            <button className="comment-action-btn delete" onClick={() => onDelete(comment.id)}>Delete</button>
          )}
        </div>
        {replyOpen && (
          <div className="reply-form">
            <textarea
              className="reply-textarea"
              placeholder={`Reply to ${comment.author_name}…`}
              value={replyText}
              onChange={e => setReplyText(e.target.value)}
            />
            <div className="reply-actions">
              <button className="reply-submit" onClick={handleReply}>Post reply</button>
              <button className="reply-cancel" onClick={() => setReplyOpen(false)}>Cancel</button>
            </div>
          </div>
        )}
        {comment.replies && comment.replies.length > 0 && (
          <div className="comment-replies">
            {comment.replies.map(r => (
              <CommentItem key={r.id} comment={r} user={user} postAuthorId={postAuthorId}
                onDelete={onDelete} onReply={onReply} onEdit={onEdit} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPost();
    fetchComments();
  }, [id]);

  const fetchPost = async () => {
    try {
      const { data } = await getPost(id);
      setPost(data);
      setLiked(data.liked);
      setLikeCount(data.like_count);
    } catch {
      toast.error('Post not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const { data } = await getComments(id);
      setComments(data);
    } catch (e) { console.error(e); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await deletePost(id);
      toast.success('Post deleted');
      navigate('/');
    } catch { toast.error('Failed to delete'); }
  };

  const handleLike = async () => {
    if (!user) { toast.error('Sign in to like posts'); return; }
    try {
      const { data } = await likePost(id);
      setLiked(data.liked);
      setLikeCount(c => data.liked ? c + 1 : c - 1);
    } catch { }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const { data } = await createComment(id, { content: commentText });
      setComments(prev => [...prev, data]);
      setCommentText('');
      toast.success('Comment posted');
    } catch { toast.error('Failed to post comment'); }
  };

  const handleReply = async (parentId, content) => {
    try {
      const { data } = await createComment(id, { content, parent_id: parentId });
      setComments(prev => prev.map(c =>
        c.id === parentId ? { ...c, replies: [...(c.replies || []), data] } : c
      ));
    } catch { toast.error('Failed to post reply'); }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await deleteComment(commentId);
      // Remove from tree
      const removeFromTree = (list) => list
        .filter(c => c.id !== commentId)
        .map(c => ({ ...c, replies: removeFromTree(c.replies || []) }));
      setComments(removeFromTree);
      toast.success('Comment deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleEditComment = async (commentId, content) => {
    try {
      const { data } = await editComment(commentId, { content });
      const updateInTree = (list) => list.map(c =>
        c.id === commentId ? { ...c, content: data.content } :
          { ...c, replies: updateInTree(c.replies || []) }
      );
      setComments(updateInTree);
    } catch { toast.error('Failed to edit'); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!post) return null;

  const tags = post.tags ? post.tags.split(',').map(t => t.trim()).filter(Boolean) : [];
  const isOwner = user && user.id === post.author_id;

  return (
    <div className="post-detail">
      <div className="container-sm">
        {post.cover_image && <img src={post.cover_image} alt={post.title} className="post-cover" />}

        <div className="post-header">
          {tags.length > 0 && (
            <div className="post-card-tags" style={{ marginBottom: '12px' }}>
              {tags.map(t => <span key={t} className="tag">{t}</span>)}
            </div>
          )}
          <h1 className="post-title">{post.title}</h1>
          <div className="post-byline">
            <Link to={`/profile/${post.author_id}`} className="byline-author">
              <img src={post.author_avatar} alt={post.author_name} className="byline-avatar" />
              <div className="byline-info">
                <div className="byline-name">{post.author_name}</div>
                <div className="byline-date">{format(new Date(post.created_at), 'MMM d, yyyy')}</div>
              </div>
            </Link>
            <span className="byline-sep">·</span>
            <span className="byline-stat">👁 {post.views} views</span>
            <span className="byline-stat">❤ {likeCount}</span>
          </div>
        </div>

        <div className="post-body" dangerouslySetInnerHTML={{ __html: post.content }} />

        <div className="post-actions">
          <button className={`like-btn${liked ? ' liked' : ''}`} onClick={handleLike}>
            {liked ? '❤' : '🤍'} {likeCount}
          </button>
          {isOwner && (
            <>
              <Link to={`/edit/${post.id}`} className="edit-btn">✏ Edit</Link>
              <button className="delete-btn" onClick={handleDelete}>🗑 Delete</button>
            </>
          )}
        </div>

        {/* Comments */}
        <div className="comments-section">
          <h2 className="comments-title">Comments ({comments.reduce((acc, c) => acc + 1 + (c.replies?.length || 0), 0)})</h2>
          {user ? (
            <form className="comment-form" onSubmit={handleComment}>
              <textarea
                className="comment-textarea"
                placeholder="Share your thoughts…"
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
              />
              <div><button type="submit" className="comment-submit">Post comment</button></div>
            </form>
          ) : (
            <p style={{ marginBottom: '24px', color: 'var(--fog)' }}>
              <Link to="/login" style={{ color: 'var(--accent)' }}>Sign in</Link> to leave a comment.
            </p>
          )}
          <div className="comment-thread">
            {comments.length === 0 ? (
              <div className="empty-state" style={{ padding: '32px 0' }}>
                <div className="empty-icon">💬</div>
                <p>No comments yet. Start the conversation!</p>
              </div>
            ) : (
              comments.map(c => (
                <CommentItem key={c.id} comment={c} user={user}
                  postAuthorId={post.author_id}
                  onDelete={handleDeleteComment}
                  onReply={handleReply}
                  onEdit={handleEditComment} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
