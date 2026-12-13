import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { usePermissions } from '../../hooks/usePermissions';
import { API_URL } from '../../utils/api';

export default function AdminStaffManagement() {
  const { hasPermission } = usePermissions();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [username, setUsername] = useState('');
  const [temporaryPassword, setTemporaryPassword] = useState(null);

  const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
  const headers = { Authorization: `Token ${token}` };

  const fetchStaff = async () => {
    setError('');
    try {
      const response = await axios.get(`${API_URL}/admin/staff/`, { headers });
      setStaff(response.data);
    } catch (requestError) {
      console.error('Failed to load staff users:', requestError);
      setError(requestError.response?.data?.detail || 'Could not load staff users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const startEditing = (user) => {
    setEditingId(user.id);
    setUsername(user.username);
  };

  const saveUsername = async (id) => {
    try {
      await axios.patch(`${API_URL}/admin/staff/${id}/`, { username }, { headers });
      setEditingId(null);
      await fetchStaff();
    } catch (requestError) {
      console.error('Failed to update staff username:', requestError);
      window.alert(requestError.response?.data?.detail || 'Could not update username.');
    }
  };

  const resetPassword = async (user) => {
    if (!window.confirm(`Reset the password for ${user.username}?`)) return;
    try {
      const response = await axios.post(
        `${API_URL}/admin/staff/${user.id}/reset-password/`,
        {},
        { headers },
      );
      setTemporaryPassword(response.data);
    } catch (requestError) {
      console.error('Failed to reset staff password:', requestError);
      window.alert(requestError.response?.data?.detail || 'Could not reset password.');
    }
  };

  const deleteStaff = async (user) => {
    if (!window.confirm(`Delete staff user ${user.username}? This cannot be undone.`)) return;
    try {
      await axios.delete(`${API_URL}/admin/staff/${user.id}/`, { headers });
      await fetchStaff();
    } catch (requestError) {
      console.error('Failed to delete staff user:', requestError);
      window.alert(requestError.response?.data?.detail || 'Could not delete staff user.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-primary">Manage Staff</h1>
          <p className="mt-1 text-sm text-text/60">Change usernames, reset passwords, or remove staff accounts.</p>
        </div>
        {hasPermission('admin_users.create') && (
          <Link
            to="/admin/admin/groups"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-primary-dark"
          >
            Create Staff User
          </Link>
        )}
      </header>

      {temporaryPassword && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-900">
          <div className="font-bold">Temporary password for {temporaryPassword.user.username}</div>
          <code className="mt-2 block select-all rounded bg-white p-3 font-mono">
            {temporaryPassword.temp_password}
          </code>
          <p className="mt-2">The staff member will be asked to change this password at next login.</p>
          <button
            type="button"
            onClick={() => setTemporaryPassword(null)}
            className="mt-2 font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      <div className="overflow-x-auto rounded-xl border border-border bg-white shadow-sm">
        {loading ? (
          <p className="p-8 text-center text-text/60">Loading staff users...</p>
        ) : (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-border bg-cream text-xs uppercase text-text/60">
              <tr>
                <th className="px-4 py-3">Staff member</th>
                <th className="px-4 py-3">Username</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {staff.map((user) => (
                <tr key={user.id}>
                  <td className="px-4 py-4">
                    <div className="font-medium text-text">{user.first_name} {user.last_name}</div>
                    <div className="text-xs text-text/50">{user.email || user.employee_id}</div>
                  </td>
                  <td className="px-4 py-4">
                    {editingId === user.id ? (
                      <input
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        className="w-48 rounded border border-border px-2 py-1"
                        aria-label={`Username for ${user.first_name} ${user.last_name}`}
                      />
                    ) : user.username}
                  </td>
                  <td className="px-4 py-4">{user.department || '—'}</td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      {editingId === user.id ? (
                        <>
                          <button type="button" onClick={() => saveUsername(user.id)} className="font-semibold text-primary">Save</button>
                          <button type="button" onClick={() => setEditingId(null)} className="text-text/60">Cancel</button>
                        </>
                      ) : (
                        <>
                          {hasPermission('admin_users.edit') && (
                            <button type="button" onClick={() => startEditing(user)} className="font-semibold text-primary">Change username</button>
                          )}
                          {hasPermission('admin_users.reset_password') && (
                            <button type="button" onClick={() => resetPassword(user)} className="font-semibold text-amber-700">Reset password</button>
                          )}
                          {hasPermission('admin_users.delete') && (
                            <button type="button" onClick={() => deleteStaff(user)} className="font-semibold text-red-600">Delete</button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {staff.length === 0 && (
                <tr><td colSpan="4" className="px-4 py-10 text-center text-text/50">No staff users found.</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
