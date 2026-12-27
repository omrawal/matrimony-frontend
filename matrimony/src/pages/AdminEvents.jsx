import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAdminAuth } from '../hooks/usePermissions';
import { API_URL } from '../utils/api';

const MAX_PHOTOS = 5;

const emptyForm = {
  event_date: '',
  event_title: '',
  description: '',
  photo_urls: [],
  thumbnail_url: '',
};

export default function AdminEvents() {
  const { isAdmin, loading } = useAdminAuth();
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const token = localStorage.getItem('admin_token') || localStorage.getItem('token');

  const fetchEvents = useCallback(async () => {
    setLoadingEvents(true);
    setErrorMessage('');
    try {
      const res = await axios.get(`${API_URL}/events/`);
      setEvents(res.data);
    } catch (err) {
      console.error('Error fetching events:', err);
      setErrorMessage('Failed to load events.');
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) fetchEvents();
  }, [isAdmin, fetchEvents]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (ev) => {
    setEditingId(ev.id);
    setForm({
      event_date: ev.event_date || '',
      event_title: ev.event_title || '',
      description: ev.description || '',
      photo_urls: ev.photo_urls || [],
      thumbnail_url: ev.thumbnail_url || '',
    });
    setShowForm(true);
  };

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    if (form.photo_urls.length + files.length > MAX_PHOTOS) {
      alert(`An event can have at most ${MAX_PHOTOS} photos.`);
      e.target.value = '';
      return;
    }
    setUploading(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const data = new FormData();
        data.append('file', file);
        const res = await axios.post(`${API_URL}/cloudinary-upload/`, data, {
          headers: { Authorization: `Token ${token}` },
        });
        uploaded.push(res.data.secure_url);
      }
      setForm((prev) => ({ ...prev, photo_urls: [...prev.photo_urls, ...uploaded] }));
    } catch (err) {
      console.error('Upload failed:', err);
      alert('Failed to upload photo.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removePhoto = (url) => {
    setForm((prev) => ({
      ...prev,
      photo_urls: prev.photo_urls.filter((u) => u !== url),
      thumbnail_url: prev.thumbnail_url === url ? '' : prev.thumbnail_url,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.event_date || !form.event_title) {
      alert('Event date and title are required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        event_date: form.event_date,
        event_title: form.event_title,
        description: form.description,
        photo_urls: form.photo_urls,
        thumbnail_url: form.thumbnail_url,
      };
      if (editingId) {
        await axios.put(`${API_URL}/events/${editingId}/`, payload, {
          headers: { Authorization: `Token ${token}` },
        });
      } else {
        await axios.post(`${API_URL}/events/`, payload, {
          headers: { Authorization: `Token ${token}` },
        });
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await fetchEvents();
    } catch (err) {
      console.error('Save failed:', err);
      const detail = err.response?.data;
      alert(`Failed to save event. ${detail ? JSON.stringify(detail) : ''}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event? It will be removed from the public gallery.')) return;
    try {
      await axios.delete(`${API_URL}/events/${id}/`, {
        headers: { Authorization: `Token ${token}` },
      });
      await fetchEvents();
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete event.');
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
        <h1 className="text-2xl font-serif font-bold text-primary">Event Gallery</h1>
        <button
          onClick={openCreate}
          className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors"
        >
          + Add Event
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
            {editingId ? 'Edit Event' : 'New Event'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text/70 mb-1">Event Date *</label>
              <input
                type="date"
                value={form.event_date}
                onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                className="w-full p-2 border border-border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text/70 mb-1">Event Title *</label>
              <input
                type="text"
                value={form.event_title}
                onChange={(e) => setForm({ ...form, event_title: e.target.value })}
                className="w-full p-2 border border-border rounded-lg"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text/70 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full p-2 border border-border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text/70 mb-1">
              Photos ({form.photo_urls.length}/{MAX_PHOTOS})
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleUpload}
              disabled={uploading || form.photo_urls.length >= MAX_PHOTOS}
              className="block text-sm"
            />
            {uploading && <p className="text-xs text-text/50 mt-1">Uploading...</p>}

            {form.photo_urls.length > 0 && (
              <div className="mt-3 grid grid-cols-3 sm:grid-cols-5 gap-3">
                {form.photo_urls.map((url) => (
                  <div key={url} className="relative group">
                    <img src={url} alt="Event" className="w-full h-24 object-cover rounded-lg border border-border" />
                    <button
                      type="button"
                      onClick={() => removePhoto(url)}
                      className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 text-xs leading-none"
                      aria-label="Remove photo"
                    >
                      ✕
                    </button>
                    <label className="mt-1 flex items-center gap-1 text-[11px] text-text/60 cursor-pointer">
                      <input
                        type="radio"
                        name="thumbnail"
                        checked={form.thumbnail_url === url}
                        onChange={() => setForm({ ...form, thumbnail_url: url })}
                      />
                      Thumbnail
                    </label>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-text/50 mt-2">
              If no thumbnail is selected, the gallery shows a collage of the photos.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="bg-primary text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Event'}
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

      {loadingEvents ? (
        <div className="min-h-[200px] flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : events.length === 0 ? (
        <p className="text-text/50">No events yet. Click "Add Event" to create one.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((ev) => (
            <div key={ev.id} className="bg-white rounded-xl border border-border overflow-hidden">
              {ev.thumbnail_url ? (
                <img src={ev.thumbnail_url} alt={ev.event_title} className="w-full h-40 object-cover" />
              ) : ev.photo_urls?.length ? (
                <div className="grid grid-cols-2 gap-0.5 h-40">
                  {ev.photo_urls.slice(0, 4).map((url, i) => (
                    <img key={i} src={url} alt="" className="w-full h-full object-cover" />
                  ))}
                </div>
              ) : (
                <div className="w-full h-40 bg-cream flex items-center justify-center text-3xl">📸</div>
              )}
              <div className="p-4">
                <h3 className="font-serif font-bold text-primary">{ev.event_title}</h3>
                <p className="text-xs text-text/50 mt-1">{ev.event_date}</p>
                {ev.description && <p className="text-sm text-text/70 mt-2 line-clamp-2">{ev.description}</p>}
                <p className="text-xs text-text/50 mt-2">{ev.photos_count} photo(s)</p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => openEdit(ev)}
                    className="flex-1 bg-cream border border-border text-text py-1.5 rounded-lg text-sm hover:bg-border/40 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(ev.id)}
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
