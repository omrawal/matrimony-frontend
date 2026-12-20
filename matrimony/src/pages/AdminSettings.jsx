import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '../hooks/usePermissions';
import { API_URL } from '../utils/api';

export default function AdminSettings() {
  const { isAdmin, loading } = useAdminAuth();
  const [settings, setSettings] = useState({});
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (isAdmin) {
      fetchSettings();
    }
  }, [isAdmin]);

  const fetchSettings = async () => {
    setLoadingSettings(true);
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/settings/`, {
        headers: { Authorization: `Token ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
      }
    } catch (err) {
      console.error('Error fetching settings:', err);
    } finally {
      setLoadingSettings(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/settings/`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`
        },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        setMessage('Settings saved successfully!');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      console.error('Error saving settings:', err);
      setMessage('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return <div>Access denied</div>;
  }

  return (
    <div className="w-full min-w-0">
        <h1 className="text-2xl font-serif font-bold text-primary mb-6">System Settings</h1>
        
        {message && (
          <div className={`mb-4 p-3 rounded-lg ${message.includes('Failed') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
            {message}
          </div>
        )}
        
        {loadingSettings ? (
          <div className="min-h-screen bg-cream flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <form onSubmit={handleSave} className="max-w-2xl space-y-6">
            <div className="bg-white rounded-xl border border-border p-6">
              <h2 className="text-lg font-serif font-bold text-primary mb-4">General Settings</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text/70 mb-1">Site Name</label>
                  <input
                    type="text"
                    value={settings.site_name || 'Brahman Seva Samaj'}
                    onChange={(e) => setSettings({...settings, site_name: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text/70 mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={settings.contact_email || ''}
                    onChange={(e) => setSettings({...settings, contact_email: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text/70 mb-1">Support Phone</label>
                  <input
                    type="text"
                    value={settings.support_phone || ''}
                    onChange={(e) => setSettings({...settings, support_phone: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text/70 mb-1">Default Visibility Days</label>
                  <input
                    type="number"
                    value={settings.default_visibility_days || 365}
                    onChange={(e) => setSettings({...settings, default_visibility_days: Number(e.target.value)})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-border p-6">
              <h2 className="text-lg font-serif font-bold text-primary mb-4">Matching Settings</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text/70 mb-1">Minimum Match Score</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={settings.min_match_score || 70}
                    onChange={(e) => setSettings({...settings, min_match_score: Number(e.target.value)})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text/70 mb-1">Max Daily Interests</label>
                  <input
                    type="number"
                    min="1"
                    value={settings.max_daily_interests || 10}
                    onChange={(e) => setSettings({...settings, max_daily_interests: Number(e.target.value)})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-border p-6">
              <h2 className="text-lg font-serif font-bold text-primary mb-4">Notification Settings</h2>
              <div className="space-y-4">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.email_notifications !== false}
                    onChange={(e) => setSettings({...settings, email_notifications: e.target.checked})}
                    className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
                  />
                  <span className="text-text/70">Enable Email Notifications</span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.sms_notifications !== false}
                    onChange={(e) => setSettings({...settings, sms_notifications: e.target.checked})}
                    className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
                  />
                  <span className="text-text/70">Enable SMS Notifications</span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.push_notifications !== false}
                    onChange={(e) => setSettings({...settings, push_notifications: e.target.checked})}
                    className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
                  />
                  <span className="text-text/70">Enable Push Notifications</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        )}
      </div>
  );
}