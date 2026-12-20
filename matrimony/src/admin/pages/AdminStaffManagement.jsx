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
  const [showInactive, setShowInactive] = useState(false);
  const [availableGroups, setAvailableGroups] = useState([]);
  const [editingGroupsUser, setEditingGroupsUser] = useState(null);
  const [selectedGroupIds, setSelectedGroupIds] = useState([]);
  const [savingGroups, setSavingGroups] = useState(false);

  const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
  const headers = { Authorization: `Token ${token}` };

  const fetchStaff = async () => {
    setError('');
    try {
      const response = await axios.get(`${API_URL}/admin/staff/`, {
        headers,
        params: showInactive ? { include_inactive: 'true' } : {},
      });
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
  }, [showInactive]);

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
    if (!window.confirm(`Deactivate staff user ${user.username}? They will no longer be able to sign in.`)) return;
    try {
      await axios.delete(`${API_URL}/admin/staff/${user.id}/`, { headers });
      await fetchStaff();
    } catch (requestError) {
      console.error('Failed to delete staff user:', requestError);
      window.alert(requestError.response?.data?.detail || 'Could not delete staff user.');
    }
  };

  const restoreStaff = async (user) => {
    try {
      await axios.post(`${API_URL}/admin/staff/${user.id}/restore/`, {}, { headers });
      await fetchStaff();
    } catch (requestError) {
      console.error('Failed to reactivate staff user:', requestError);
      window.alert(requestError.response?.data?.detail || 'Could not reactivate staff user.');
    }
  };

  const editGroups = async (user) => {
    setError('');
    try {
      const response = await axios.get(`${API_URL}/admin/groups/`, { headers });
      setAvailableGroups(response.data.filter(group => (
        !(group.name === 'Super Admins' && group.is_system_group)
      )));
      setSelectedGroupIds((user.groups || []).map(group => group.id));
      setEditingGroupsUser(user);
    } catch (requestError) {
      console.error('Failed to load groups for staff permissions:', requestError);
      setError(requestError.response?.data?.detail || 'Could not load permission groups.');
    }
  };

  const saveGroups = async () => {
    if (!editingGroupsUser) return;
    setSavingGroups(true);
    setError('');
    try {
      await axios.patch(
        `${API_URL}/admin/staff/${editingGroupsUser.id}/`,
        { group_ids: selectedGroupIds },
        { headers },
      );
      setEditingGroupsUser(null);
      await fetchStaff();
    } catch (requestError) {
      console.error('Failed to update staff permissions:', requestError);
      setError(
        requestError.response?.data?.group_ids?.[0]
        || requestError.response?.data?.detail
        || requestError.response?.data?.error
        || 'Could not update staff permissions.',
      );
    } finally {
      setSavingGroups(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-primary">Manage Staff</h1>
          <p className="mt-1 text-sm text-text/60">Change usernames, reset passwords, or deactivate staff accounts.</p>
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

      <label className="flex items-center gap-2 text-sm text-text/70">
        <input
          type="checkbox"
          checked={showInactive}
          onChange={event => setShowInactive(event.target.checked)}
          className="h-4 w-4 accent-primary"
        />
        Include deactivated staff
      </label>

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
                <th className="px-4 py-3">Permission groups</th>
                <th className="px-4 py-3">Status</th>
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
                    <div className="mb-1 text-xs text-text/60">
                      {user.groups?.map(group => group.name).join(', ') || 'No groups assigned'}
                    </div>
                    {user.is_active && hasPermission('admin_users.assign_group') && (
                      <button
                        type="button"
                        onClick={() => editGroups(user)}
                        className="font-semibold text-primary"
                      >
                        Edit permissions
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <span className={user.is_active ? 'text-green-700' : 'text-gray-500'}>
                      {user.is_active ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      {editingId === user.id ? (
                        <>
                          <button type="button" onClick={() => saveUsername(user.id)} className="font-semibold text-primary">Save</button>
                          <button type="button" onClick={() => setEditingId(null)} className="text-text/60">Cancel</button>
                        </>
                      ) : (
                        <>
                          {user.is_active && hasPermission('admin_users.edit') && (
                            <button type="button" onClick={() => startEditing(user)} className="font-semibold text-primary">Change username</button>
                          )}
                          {user.is_active && hasPermission('admin_users.reset_password') && (
                            <button type="button" onClick={() => resetPassword(user)} className="font-semibold text-amber-700">Reset password</button>
                          )}
                          {hasPermission('admin_users.delete') && (user.is_active ? (
                            <button type="button" onClick={() => deleteStaff(user)} className="font-semibold text-red-600">Deactivate</button>
                          ) : (
                            <button type="button" onClick={() => restoreStaff(user)} className="font-semibold text-green-700">Reactivate</button>
                          ))}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {staff.length === 0 && (
                <tr><td colSpan="6" className="px-4 py-10 text-center text-text/50">No staff users found.</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {editingGroupsUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-serif font-bold text-primary">Edit staff permissions</h2>
            <p className="mt-1 text-sm text-text/60">
              Choose groups for {editingGroupsUser.first_name} {editingGroupsUser.last_name}.
            </p>
            <div className="mt-4 max-h-80 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
              {availableGroups.map(group => (
                <label key={group.id} className="flex items-start gap-3 rounded-lg p-2 hover:bg-cream">
                  <input
                    type="checkbox"
                    checked={selectedGroupIds.includes(group.id)}
                    onChange={() => setSelectedGroupIds(current => (
                      current.includes(group.id)
                        ? current.filter(id => id !== group.id)
                        : [...current, group.id]
                    ))}
                    className="mt-1 h-4 w-4 accent-primary"
                  />
                  <span>
                    <span className="block font-medium text-text">{group.name}</span>
                    <span className="block text-xs text-text/50">{group.description || 'No description'}</span>
                  </span>
                </label>
              ))}
              {availableGroups.length === 0 && (
                <p className="text-sm text-text/50">No assignable groups are available.</p>
              )}
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingGroupsUser(null)}
                className="rounded-lg border border-border px-4 py-2"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveGroups}
                disabled={savingGroups}
                className="rounded-lg bg-primary px-4 py-2 font-semibold text-white disabled:opacity-50"
              >
                {savingGroups ? 'Saving...' : 'Save permissions'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
