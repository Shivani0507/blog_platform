import React from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

export default function PostCard({ post }) {
  const tags = post.tags ? post.tags.split(',').map(t => t.trim()).filter(Boolean) : [];

  return (
    <article className="post-card">
      <div className="post-card-image">
        {post.cover_image
          ? <img src={post.cover_image} alt={post.title} />
          : post.title.slice(0, 2)
        }
      </div>
      <div className="post-card-body">
        {tags.length > 0 && (
          <div className="post-card-tags">
            {tags.slice(0, 3).map(t => <span key={t} className="tag">{t}</span>)}
          </div>
        )}
        <Link to={`/post/${post.id}`}>
          <h2 className="post-card-title">{post.title}</h2>
        </Link>
        <p className="post-card-excerpt">{post.excerpt}</p>
        <div className="post-card-meta">
          <Link to={`/profile/${post.author_id}`} className="post-card-author">
            <img src={post.author_avatar} alt={post.author_name} className="author-avatar" />
            <span className="author-name">{post.author_name}</span>
          </Link>
          <div className="post-card-stats">
            <span className="stat">👁 {post.views || 0}</span>
            <span className="stat">❤ {post.like_count || 0}</span>
            <span className="stat">💬 {post.comment_count || 0}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
