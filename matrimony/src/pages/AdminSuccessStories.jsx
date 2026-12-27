import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAdminAuth } from '../hooks/usePermissions';
import { API_URL } from '../utils/api';

const emptyForm = {
  date: '',
  male_name: '',
  male_title: '',
  female_name: '',
  female_title: '',
  photo_url: '',
  photo_type: 'wedding',
};

export default function AdminSuccessStories() {
  const { isAdmin, loading } = useAdminAuth();
  const [stories, setStories] = useState([]);
  const [loadingStories, setLoadingStories] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const token = localStorage.getItem('admin_token') || localStorage.getItem('token');

  const fetchStories = useCallback(async () => {
    setLoadingStories(true);
    setErrorMessage('');
    try {
      const res = await axios.get(`${API_URL}/success-stories/`);
      setStories(res.data);
    } catch (err) {
      console.error('Error fetching success stories:', err);
      setErrorMessage('Failed to load success stories.');
    } finally {
      setLoadingStories(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) fetchStories();
  }, [isAdmin, fetchStories]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (story) => {
    setEditingId(story.id);
    setForm({
      date: story.date || '',
      male_name: story.male_name || '',
      male_title: story.male_title || '',
      female_name: story.female_name || '',
      female_title: story.female_title || '',
      photo_url: story.photo_url || '',
      photo_type: story.photo_type || 'wedding',
    });
    setShowForm(true);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const data = new FormData();
      data.append('file', file);
      const res = await axios.post(`${API_URL}/cloudinary-upload/`, data, {
        headers: { Authorization: `Token ${token}` },
      });
      setForm((prev) => ({ ...prev, photo_url: res.data.secure_url }));
    } catch (err) {
      console.error('Upload failed:', err);
      alert('Failed to upload photo.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.date || !form.male_name || !form.female_name) {
      alert('Date, male name and female name are required.');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await axios.put(`${API_URL}/success-stories/${editingId}/`, form, {
          headers: { Authorization: `Token ${token}` },
        });
      } else {
        await axios.post(`${API_URL}/success-stories/`, form, {
          headers: { Authorization: `Token ${token}` },
        });
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await fetchStories();
    } catch (err) {
      console.error('Save failed:', err);
      const detail = err.response?.data;
      alert(`Failed to save success story. ${detail ? JSON.stringify(detail) : ''}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this success story? It will be removed from the public gallery.')) return;
    try {
      await axios.delete(`${API_URL}/success-stories/${id}/`, {
        headers: { Authorization: `Token ${token}` },
      });
      await fetchStories();
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete success story.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) return <div>Access denied</div>;

  return (
    <div className="w-full min-w-0">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-serif font-bold text-primary">Success Stories</h1>
        <button
          onClick={openCreate}
          className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors"
        >
          + Add Success Story
        </button>
      </div>

      {errorMessage && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSave} className="mb-8 bg-white rounded-xl border border-border p-5 space-y-4">
          <h2 className="font-serif font-bold text-primary text-lg">
            {editingId ? 'Edit Success Story' : 'New Success Story'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text/70 mb-1">Date *</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full p-2 border border-border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text/70 mb-1">Photo Type</label>
              <select
                value={form.photo_type}
                onChange={(e) => setForm({ ...form, photo_type: e.target.value })}
                className="w-full p-2 border border-border rounded-lg"
              >
                <option value="wedding">Wedding</option>
                <option value="engagement">Engagement</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text/70 mb-1">Male Candidate Name *</label>
              <input
                type="text"
                value={form.male_name}
                onChange={(e) => setForm({ ...form, male_name: e.target.value })}
                className="w-full p-2 border border-border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text/70 mb-1">Male Program Title</label>
              <input
                type="text"
                value={form.male_title}
                onChange={(e) => setForm({ ...form, male_title: e.target.value })}
                className="w-full p-2 border border-border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text/70 mb-1">Female Candidate Name *</label>
              <input
                type="text"
                value={form.female_name}
                onChange={(e) => setForm({ ...form, female_name: e.target.value })}
                className="w-full p-2 border border-border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text/70 mb-1">Female Program Title</label>
              <input
                type="text"
                value={form.female_title}
                onChange={(e) => setForm({ ...form, female_title: e.target.value })}
                className="w-full p-2 border border-border rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text/70 mb-1">Photo</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              disabled={uploading}
              className="block text-sm"
            />
            {uploading && <p className="text-xs text-text/50 mt-1">Uploading...</p>}
            {form.photo_url && (
              <div className="mt-3 relative inline-block">
                <img src={form.photo_url} alt="Couple" className="h-32 object-cover rounded-lg border border-border" />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, photo_url: '' })}
                  className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 text-xs leading-none"
                  aria-label="Remove photo"
                >
                  ✕
                </button>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="bg-primary text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Success Story'}
            </button>
            <button
              type="button"
              onClick={() => { setShowForm(false); setEditingId(null); setForm(emptyForm); }}
              className="px-5 py-2 rounded-lg text-sm font-medium border border-border hover:bg-cream transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loadingStories ? (
        <div className="min-h-[200px] flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : stories.length === 0 ? (
        <p className="text-text/50">No success stories yet. Click "Add Success Story" to create one.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stories.map((story) => (
            <div key={story.id} className="bg-white rounded-xl border border-border overflow-hidden">
              {story.photo_url ? (
                <img src={story.photo_url} alt={`${story.male_name} & ${story.female_name}`} className="w-full h-40 object-cover" />
              ) : (
                <div className="w-full h-40 bg-cream flex items-center justify-center text-3xl">💍</div>
              )}
              <div className="p-4">
                <h3 className="font-serif font-bold text-primary">
                  {story.male_name} &amp; {story.female_name}
                </h3>
                <p className="text-xs text-text/50 mt-1">{story.date}</p>
                <p className="text-xs text-text/60 mt-1">
                  {story.male_title}{story.male_title && story.female_title ? ' • ' : ''}{story.female_title}
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => openEdit(story)}
                    className="flex-1 bg-cream border border-border text-text py-1.5 rounded-lg text-sm hover:bg-border/40 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(story.id)}
                    className="flex-1 bg-red-600 text-white py-1.5 rounded-lg text-sm hover:bg-red-700 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
