import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getPosts } from '../utils/api';
import PostCard from '../components/PostCard';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState('');

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getPosts({ page, limit: 9, search });
      setPosts(data.posts);
      setTotalPages(data.pages || 1);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-content">
          <p className="hero-eyebrow">A Place for Ideas</p>
          <h1>Read, Write &<br /><em>Inspire.</em></h1>
          <p className="hero-sub">Discover thoughtful stories and share your own perspective with a community of readers.</p>
          <div className="hero-actions">
            {user
              ? <Link to="/create" className="hero-btn-primary">Write a post</Link>
              : <Link to="/register" className="hero-btn-primary">Start writing</Link>
            }
            <a href="#posts" className="hero-btn-ghost">Explore posts ↓</a>
          </div>
        </div>
      </section>

      {/* Posts */}
      <section className="posts-section" id="posts">
        <div className="container">
          <form className="search-bar" onSubmit={handleSearch}>
            <input
              type="text"
              className="search-input"
              placeholder="Search posts by title or content…"
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
            />
            <button type="submit" className="btn-primary">Search</button>
            {search && (
              <button type="button" className="btn-secondary" onClick={() => { setSearch(''); setSearchInput(''); setPage(1); }}>Clear</button>
            )}
          </form>

          <div className="section-header">
            <h2 className="section-title">{search ? `Results for "${search}"` : 'Latest Posts'}</h2>
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
              <div className="spinner" />
            </div>
          ) : posts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <h3 className="empty-title">No posts yet</h3>
              <p>Be the first to share something.</p>
              {user && <Link to="/create" className="btn-primary" style={{ display: 'inline-block', marginTop: '16px' }}>Write now</Link>}
            </div>
          ) : (
            <>
              <div className="posts-grid">
                {posts.map(post => <PostCard key={post.id} post={post} />)}
              </div>
              {totalPages > 1 && (
                <div className="pagination">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button key={p} className={`page-btn${p === page ? ' active' : ''}`} onClick={() => setPage(p)}>{p}</button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
