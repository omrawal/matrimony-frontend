import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '../hooks/usePermissions';
import { API_URL } from '../utils/api';

export default function AdminGroups() {
  const { isAdmin, loading } = useAdminAuth();
  const [groups, setGroups] = useState([]);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [editingGroup, setEditingGroup] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', permissions: [] });
  const [availablePermissions, setAvailablePermissions] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      fetchGroups();
      fetchPermissions();
    }
  }, [isAdmin]);

  const fetchGroups = async () => {
    setLoadingGroups(true);
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/groups/`, {
        headers: { Authorization: `Token ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setGroups(data);
      }
    } catch (err) {
      console.error('Error fetching groups:', err);
    } finally {
      setLoadingGroups(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/groups/permissions/`, {
        headers: { Authorization: `Token ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAvailablePermissions(data);
      }
    } catch (err) {
      console.error('Error fetching permissions:', err);
    }
  };

  const handleCreate = () => {
    setEditingGroup(null);
    setFormData({ name: '', description: '', permissions: [] });
  };

  const handleEdit = (group) => {
    setEditingGroup(group);
    setFormData({
      name: group.name,
      description: group.description || '',
      permissions: group.permissions || [],
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const url = editingGroup
        ? `${API_URL}/admin/groups/${editingGroup.id}/`
        : `${API_URL}/admin/groups/`;
      const method = editingGroup ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        fetchGroups();
        setEditingGroup(null);
        setFormData({ name: '', description: '', permissions: [] });
      }
    } catch (err) {
      console.error('Error saving group:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this group?')) return;
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/groups/${id}/`, {
        method: 'DELETE',
        headers: { Authorization: `Token ${token}` }
      });
      if (res.ok) {
        fetchGroups();
      }
    } catch (err) {
      console.error('Error deleting group:', err);
    }
  };

  const handleClone = async (id) => {
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/groups/${id}/clone/`, {
        method: 'POST',
        headers: { Authorization: `Token ${token}` }
      });
      if (res.ok) {
        fetchGroups();
      }
    } catch (err) {
      console.error('Error cloning group:', err);
    }
  };

  const togglePermission = (perm) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(perm)
        ? prev.permissions.filter(p => p !== perm)
        : [...prev.permissions, perm]
    }));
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
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-serif font-bold text-primary">Groups & Permissions</h1>
          <button
            onClick={handleCreate}
            className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors"
          >
            Create Group
          </button>
        </div>

        {editingGroup !== null || formData.name ? (
          <div className="bg-white rounded-xl border border-border p-6 mb-6">
            <h2 className="text-lg font-serif font-bold text-primary mb-4">
              {editingGroup ? 'Edit Group' : 'Create Group'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text/70 mb-1">Group Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text/70 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                  rows="2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text/70 mb-2">Permissions</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-64 overflow-y-auto p-2 border border-border rounded-lg">
                  {availablePermissions.map(perm => (
                    <label key={perm} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={formData.permissions.includes(perm)}
                        onChange={() => togglePermission(perm)}
                        className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
                      />
                      <span className="text-text/70">{perm}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setEditingGroup(null);
                    setFormData({ name: '', description: '', permissions: [] });
                  }}
                  className="px-4 py-2 border border-border rounded-lg hover:bg-cream transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Group'}
                </button>
              </div>
            </form>
          </div>
        ) : null}

        {loadingGroups ? (
          <div className="min-h-screen bg-cream flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.map(group => (
              <div key={group.id} className="bg-white rounded-xl border border-border p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-primary">{group.name}</h3>
                  <span className="text-xs bg-cream px-2 py-1 rounded text-text/50">
                    {group.permissions?.length || 0} perms
                  </span>
                </div>
                <p className="text-sm text-text/50 mb-3">{group.description || 'No description'}</p>
                <div className="flex flex-wrap gap-1 mb-3">
                  {group.permissions?.slice(0, 5).map(perm => (
                    <span key={perm} className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded">
                      {perm}
                    </span>
                  ))}
                  {group.permissions?.length > 5 && (
                    <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                      +{group.permissions.length - 5} more
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(group)}
                    className="flex-1 bg-gold-600 text-white py-1 rounded text-sm hover:bg-gold-700 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleClone(group.id)}
                    className="flex-1 bg-gray-600 text-white py-1 rounded text-sm hover:bg-gray-700 transition-colors"
                  >
                    Clone
                  </button>
                  <button
                    onClick={() => handleDelete(group.id)}
                    className="flex-1 bg-red-600 text-white py-1 rounded text-sm hover:bg-red-700 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
  );
}