import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getUserProfile, getAuthorPosts, updateProfile } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function Profile() {
  const { id } = useParams();
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ bio: '', avatar: '' });

  const isOwn = user && user.id === parseInt(id);

  useEffect(() => {
    Promise.all([getUserProfile(id), getAuthorPosts(id)])
      .then(([{ data: prof }, { data: postList }]) => {
        setProfile(prof);
        setPosts(postList);
        setEditForm({ bio: prof.bio || '', avatar: prof.avatar || '' });
      })
      .catch(() => toast.error('Profile not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    try {
      const { data } = await updateProfile(editForm);
      setProfile(prev => ({ ...prev, ...data }));
      updateUser(data);
      setEditing(false);
      toast.success('Profile updated');
    } catch { toast.error('Failed to update'); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!profile) return null;

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-header">
          <img src={profile.avatar} alt={profile.username} className="profile-avatar" />
          <div style={{ flex: 1 }}>
            <h2>{profile.username}</h2>
            {profile.created_at && (
              <p style={{ fontSize: '0.82rem', color: 'var(--fog)', marginTop: '2px' }}>
                Member since {format(new Date(profile.created_at), 'MMMM yyyy')}
              </p>
            )}
            {editing ? (
              <div style={{ marginTop: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Avatar URL</label>
                  <input className="form-input" value={editForm.avatar} onChange={e => setEditForm(f => ({ ...f, avatar: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Bio</label>
                  <input className="form-input" value={editForm.bio} onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))} />
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                  <button className="btn-primary" onClick={handleSave}>Save</button>
                  <button className="btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
                </div>
              </div>
            ) : (
              <>
                {profile.bio && <p className="profile-bio">{profile.bio}</p>}
                {isOwn && (
                  <button className="btn-secondary" style={{ marginTop: '12px' }} onClick={() => setEditing(true)}>Edit profile</button>
                )}
              </>
            )}
            <div className="profile-stats" style={{ marginTop: '16px' }}>
              <div className="profile-stat">
                <div className="profile-stat-val">{posts.length}</div>
                <div className="profile-stat-label">Posts</div>
              </div>
              <div className="profile-stat">
                <div className="profile-stat-val">{posts.reduce((a, p) => a + (p.like_count || 0), 0)}</div>
                <div className="profile-stat-label">Likes</div>
              </div>
              <div className="profile-stat">
                <div className="profile-stat-val">{posts.reduce((a, p) => a + (p.views || 0), 0)}</div>
                <div className="profile-stat-label">Views</div>
              </div>
            </div>
          </div>
        </div>

        <h3 className="section-title" style={{ marginBottom: '20px' }}>
          {isOwn ? 'Your posts' : `Posts by ${profile.username}`}
        </h3>
        {posts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <p>No posts yet.</p>
          </div>
        ) : (
          <div className="posts-grid">
            {posts.map(p => <PostCard key={p.id} post={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
