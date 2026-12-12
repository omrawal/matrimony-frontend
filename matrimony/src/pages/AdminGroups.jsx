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
  
  // Staff user creation state
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [staffForm, setStaffForm] = useState({ first_name: '', last_name: '', department: '' });
  const [staffSaving, setStaffSaving] = useState(false);
  const [staffResult, setStaffResult] = useState(null); // { temp_password, user }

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

  const handleCreateStaff = () => {
    setStaffForm({ first_name: '', last_name: '', department: '' });
    setStaffResult(null);
    setShowStaffModal(true);
  };

  const handleStaffSubmit = async (e) => {
    e.preventDefault();
    setStaffSaving(true);
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/create-staff/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`
        },
        body: JSON.stringify(staffForm)
      });
      const data = await res.json();
      if (res.ok) {
        setStaffResult(data);
        fetchGroups(); // refresh groups to show new user in Viewers group
      } else {
        alert(data.error || 'Failed to create staff user');
      }
    } catch (err) {
      console.error('Error creating staff user:', err);
      alert('Failed to create staff user');
    } finally {
      setStaffSaving(false);
    }
  };

  const copyTempPassword = () => {
    if (staffResult?.temp_password) {
      navigator.clipboard.writeText(staffResult.temp_password);
      alert('Temporary password copied to clipboard!');
    }
  };

  const closeStaffModal = () => {
    setShowStaffModal(false);
    setStaffResult(null);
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
          <div className="flex gap-2">
            <button
              onClick={handleCreateStaff}
              className="bg-gold text-primary font-semibold px-4 py-2 rounded-lg shadow-sm hover:bg-primary hover:text-white transition-colors"
            >
              + Create Staff User
            </button>
            <button
              onClick={handleCreate}
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors"
            >
              Create Group
            </button>
          </div>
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
                    className="flex-1 bg-gold text-primary font-semibold py-1 rounded text-sm hover:bg-primary hover:text-white transition-colors"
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

        {/* Staff User Creation Modal */}
        {showStaffModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-serif font-bold text-primary mb-4">
                {staffResult ? 'Staff User Created' : 'Create Staff User'}
              </h2>
              
              {staffResult ? (
                <div className="space-y-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-green-800 font-medium">Staff user created successfully!</p>
                    <p className="text-sm text-green-700 mt-1">
                      Username: {staffResult.user.username} ({staffResult.user.email || 'No email provided'})
                    </p>
                    <p className="text-sm text-green-700">
                      Employee ID: {staffResult.user.employee_id}
                    </p>
                    <p className="text-sm text-green-700">
                      Assigned to: {staffResult.user.groups?.join(', ') || 'Viewers'}
                    </p>
                  </div>
                  
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <p className="text-amber-800 font-medium mb-2">Temporary Password (show once):</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={staffResult.temp_password}
                        readOnly
                        className="flex-1 font-mono text-sm bg-white border border-amber-300 rounded px-3 py-2"
                      />
                      <button
                        onClick={copyTempPassword}
                        className="bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition-colors whitespace-nowrap"
                      >
                        Copy
                      </button>
                    </div>
                    <p className="text-xs text-amber-700 mt-2">
                      Share this password securely. The user must change it on first login.
                    </p>
                  </div>
                  
                  <button
                    onClick={closeStaffModal}
                    className="w-full bg-primary text-white py-2 rounded-lg hover:bg-primary-dark transition-colors"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleStaffSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-text/70 mb-1">First Name *</label>
                      <input
                        type="text"
                        name="first_name"
                        value={staffForm.first_name}
                        onChange={(e) => setStaffForm({...staffForm, first_name: e.target.value})}
                        className="w-full p-2 border border-border rounded-lg"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text/70 mb-1">Last Name *</label>
                      <input
                        type="text"
                        name="last_name"
                        value={staffForm.last_name}
                        onChange={(e) => setStaffForm({...staffForm, last_name: e.target.value})}
                        className="w-full p-2 border border-border rounded-lg"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text/70 mb-1">Department</label>
                    <input
                      type="text"
                      name="department"
                      value={staffForm.department}
                      onChange={(e) => setStaffForm({...staffForm, department: e.target.value})}
                      className="w-full p-2 border border-border rounded-lg"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={closeStaffModal}
                      className="flex-1 border border-border text-text py-2 rounded-lg hover:bg-cream transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={staffSaving}
                      className="flex-1 bg-primary text-white py-2 rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50"
                    >
                      {staffSaving ? 'Creating...' : 'Create Staff User'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
  );
}