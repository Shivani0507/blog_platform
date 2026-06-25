import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { createPost } from '../utils/api';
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

export default function CreatePost() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', content: '', cover_image: '', tags: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    if (!form.content.trim() || form.content === '<p><br></p>') { toast.error('Content is required'); return; }
    setLoading(true);
    try {
      const { data } = await createPost(form);
      toast.success('Post published!');
      navigate(`/post/${data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="editor-page">
      <div className="container-sm">
        <h1 className="editor-title">Write a new post</h1>
        <form onSubmit={handleSubmit}>
          <div className="editor-card">
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input name="title" className="form-input" placeholder="Your compelling headline…"
                value={form.title} onChange={handleChange} required />
            </div>
            <div className="editor-row">
              <div className="form-group">
                <label className="form-label">Cover image URL</label>
                <input name="cover_image" className="form-input" placeholder="https://…"
                  value={form.cover_image} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Tags <span style={{ color: '#aaa', fontWeight: 400 }}>(comma-separated)</span></label>
                <input name="tags" className="form-input" placeholder="tech, design, life"
                  value={form.tags} onChange={handleChange} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Content *</label>
              <ReactQuill
                theme="snow"
                value={form.content}
                onChange={val => setForm(f => ({ ...f, content: val }))}
                modules={modules}
                style={{ minHeight: '260px' }}
              />
            </div>
          </div>
          <div className="editor-actions">
            <button type="button" className="btn-secondary" onClick={() => navigate('/')}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Publishing…' : 'Publish post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
