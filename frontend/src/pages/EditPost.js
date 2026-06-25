import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { getPost, updatePost } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const modules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike', 'blockquote', 'code-block'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['link', 'image'],
    ['clean'],
  ],
};

export default function EditPost() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', content: '', cover_image: '', tags: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getPost(id).then(({ data }) => {
      if (data.author_id !== user?.id) { navigate('/'); return; }
      setForm({ title: data.title, content: data.content, cover_image: data.cover_image || '', tags: data.tags || '' });
      setLoading(false);
    }).catch(() => { toast.error('Post not found'); navigate('/'); });
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updatePost(id, form);
      toast.success('Post updated!');
      navigate(`/post/${id}`);
    } catch {
      toast.error('Failed to update post');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="editor-page">
      <div className="container-sm">
        <h1 className="editor-title">Edit post</h1>
        <form onSubmit={handleSubmit}>
          <div className="editor-card">
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input name="title" className="form-input" value={form.title} onChange={handleChange} required />
            </div>
            <div className="editor-row">
              <div className="form-group">
                <label className="form-label">Cover image URL</label>
                <input name="cover_image" className="form-input" value={form.cover_image} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Tags</label>
                <input name="tags" className="form-input" value={form.tags} onChange={handleChange} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Content *</label>
              <ReactQuill theme="snow" value={form.content}
                onChange={val => setForm(f => ({ ...f, content: val }))} modules={modules}
                style={{ minHeight: '260px' }} />
            </div>
          </div>
          <div className="editor-actions">
            <button type="button" className="btn-secondary" onClick={() => navigate(`/post/${id}`)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
