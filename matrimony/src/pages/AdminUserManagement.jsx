import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../utils/api';
import AdminIdProofImage from '../components/AdminIdProofImage';
import { usePermissions } from '../hooks/usePermissions';

const editableFields = [
  'first_name', 'last_name', 'phone_number', 'email', 'date_of_birth', 'gender',
  'height', 'weight', 'complexion', 'cast', 'location', 'education', 'profession',
  'bio', 'preferences', 'pref_age_min', 'pref_age_max', 'pref_location', 'pref_cast',
  'time_of_birth', 'place_of_birth', 'astrology', 'diet', 'drink', 'mother_name',
  'father_name', 'mother_occupation', 'father_occupation', 'siblings', 'family_type',
  'family_values', 'family_location', 'mother_tongue', 'mother_contact',
  'father_contact', 'address', 'body_type', 'marital_status', 'manglik', 'shani',
];

const textAreaFields = new Set(['bio', 'preferences', 'address']);
const numberFields = new Set(['weight', 'pref_age_min', 'pref_age_max']);
const contactFields = new Set(['email', 'phone_number', 'address', 'mother_contact', 'father_contact']);

export default function AdminUserManagement() {
  const { hasPermission } = usePermissions();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  // NEW STATE: Track photo upload
  const [isUploading, setIsUploading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  
  // Password reset state
  const [resetPasswordUser, setResetPasswordUser] = useState(null);
  const [resetResult, setResetResult] = useState(null);
  const [resetting, setResetting] = useState(false);

  const fetchUsers = async () => {
    const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_URL}/admin/manage-users/`, {
        headers: { Authorization: `Token ${token}` },
        params: showInactive ? { include_inactive: 'true' } : {},
      });
      setUsers(res.data);
    } catch (err) {
      console.error("Failed to fetch users", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [showInactive]);

  const deactivateUser = async (user) => {
    if (!window.confirm(`Deactivate ${user.full_name}? They will no longer be able to sign in or appear in profile APIs.`)) return;
    const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
    try {
      await axios.delete(`${API_URL}/admin/manage-users/${user.id}/`, {
        headers: { Authorization: `Token ${token}` },
      });
      await fetchUsers();
    } catch (err) {
      window.alert(err.response?.data?.detail || err.response?.data?.error || 'Could not deactivate user.');
    }
  };

  const reactivateUser = async (user) => {
    const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
    try {
      await axios.post(`${API_URL}/admin/manage-users/${user.id}/restore/`, {}, {
        headers: { Authorization: `Token ${token}` },
      });
      await fetchUsers();
    } catch (err) {
      window.alert(err.response?.data?.detail || err.response?.data?.error || 'Could not reactivate user.');
    }
  };

  const openEditor = (user) => {
    setEditingUser(user);
    setFormData(Object.fromEntries([
      ...editableFields.map(field => [field, user[field] ?? '']),
      ['is_hidden', user.is_hidden],
    ]));
  };

    const handleDownloadPdf = async () => {
    setIsDownloading(true);
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/admin/export-pdf/`, {
        headers: { Authorization: `Token ${token}` },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `matrimony_users_summary_${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to download PDF. Check console.');
      console.error('PDF download failed:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const closeEditor = () => {
    setEditingUser(null);
    fetchUsers();
  };

  const handleInputChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    const token = localStorage.getItem('token');
    try {
      const payload = { ...formData };
      if (!hasPermission('users.view_contact')) {
        for (const field of contactFields) delete payload[field];
      }
      const res = await axios.patch(`${API_URL}/admin/manage-users/${editingUser.id}/`, payload, {
        headers: { Authorization: `Token ${token}` }
      });
      alert("User updated successfully.");
      setEditingUser(res.data);
    } catch (err) {
      alert("Failed to update user.");
    } finally {
      setIsSaving(false);
    }
  };

  // --- NEW: ADMIN PHOTO UPLOAD HANDLER ---
  const handleAdminPhotoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const token = localStorage.getItem('token');

    try {
      // Upload to backend proxy (avoids DNS issues with api.cloudinary.com)
      const uploadData = new FormData();
      uploadData.append('file', file);

      const cloudinaryRes = await axios.post(`${API_URL}/cloudinary-upload/`,
        uploadData,
        { headers: { Authorization: `Token ${token}` } }
      );

      // Save URL to User's Profile via Admin API
      await axios.post(`${API_URL}/admin/manage-users/${editingUser.id}/photos/add/`,
        { url: cloudinaryRes.data.secure_url },
        { headers: { Authorization: `Token ${token}` } }
      );

      // 4. Refresh specific user data
      const res = await axios.get(`${API_URL}/admin/manage-users/`, { headers: { Authorization: `Token ${token}` } });
      const updatedUser = res.data.find(u => u.id === editingUser.id);
      setEditingUser(updatedUser);

    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload image.');
    } finally {
      setIsUploading(false);
      event.target.value = ''; // Reset input
    }
  };

  const handlePhotoAction = async (url, action) => {
    if (action === 'delete' && !window.confirm("Delete this photo permanently?")) return;
    if (action === 'move-to-id-proof' && !window.confirm(
      "This will remove the image from the public profile and store it as a confidential ID proof. Continue?"
    )) return;
    const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
    try {
      await axios.post(`${API_URL}/admin/manage-users/${editingUser.id}/photos/${action}/`, { url }, {
        headers: { Authorization: `Token ${token}` }
      });
      const res = await axios.get(`${API_URL}/admin/manage-users/`, { headers: { Authorization: `Token ${token}` } });
      const updatedUser = res.data.find(u => u.id === editingUser.id);
      setEditingUser(updatedUser);
    } catch (err) {
      alert("Action failed.");
    }
  };

  const handleAdminIdProofUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const token = localStorage.getItem('admin_token') || localStorage.getItem('token');

    try {
      const uploadData = new FormData();
      uploadData.append('file', file);
      uploadData.append('purpose', 'id_proof');
      uploadData.append('user_id', editingUser.id);

      await axios.post(`${API_URL}/cloudinary-upload/`,
        uploadData,
        { headers: { Authorization: `Token ${token}` } }
      );

      const res = await axios.get(`${API_URL}/admin/manage-users/`, { headers: { Authorization: `Token ${token}` } });
      const updatedUser = res.data.find(u => u.id === editingUser.id);
      setEditingUser(updatedUser);

    } catch (error) {
      console.error('ID Proof upload failed:', error);
      alert('Failed to upload ID proof.');
    } finally {
      setIsUploading(false);
      event.target.value = '';
    }
  };

  const handleIdProofAction = async (proofId, action) => {
    if (action === 'delete-id-proof' && !window.confirm("Delete this ID proof permanently?")) return;
    const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
    try {
      await axios.post(`${API_URL}/admin/manage-users/${editingUser.id}/photos/${action}/`, { proof_id: proofId }, {
        headers: { Authorization: `Token ${token}` }
      });
      const res = await axios.get(`${API_URL}/admin/manage-users/`, { headers: { Authorization: `Token ${token}` } });
      const updatedUser = res.data.find(u => u.id === editingUser.id);
      setEditingUser(updatedUser);
    } catch (err) {
      alert("Action failed.");
    }
  };

  // Password reset functions
  const handleResetPassword = (user) => {
    setResetPasswordUser(user);
    setResetResult(null);
  };

  const handleResetSubmit = async () => {
    if (!resetPasswordUser) return;
    setResetting(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API_URL}/admin/reset-user-password/${resetPasswordUser.id}/`, {}, {
        headers: { Authorization: `Token ${token}` }
      });
      setResetResult(res.data);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to reset password');
    } finally {
      setResetting(false);
    }
  };

  const copyResetPassword = () => {
    if (resetResult?.temp_password) {
      navigator.clipboard.writeText(resetResult.temp_password);
      alert('Temporary password copied to clipboard!');
    }
  };

  const closeResetModal = () => {
    setResetPasswordUser(null);
    setResetResult(null);
  };

  if (loading) return <div className="p-10 text-center text-text/60">Loading...</div>;

  const q = searchQuery.trim().toLowerCase();
  const filteredUsers = users.filter((u) => {
    if (!q) return true;
    return (
      (u.full_name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.username || '').toLowerCase().includes(q) ||
      (u.location || '').toLowerCase().includes(q) ||
      (u.phone_number || '').toLowerCase().includes(q)
    );
  });

  // ==========================================
  // VIEW 1: THE EDITOR
  // ==========================================
  if (editingUser) {
    return (
      <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
        <button
          onClick={closeEditor}
          className="text-text/50 hover:text-primary mb-2 flex items-center gap-2 font-bold transition-colors"
        >
          ← Back to User List
        </button>

        {/* Core Profile Data Card */}
        <div className="bg-white rounded-xl shadow-sm border border-border p-4 sm:p-6">
          {/* Header Row: Column on mobile, row on desktop */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 mb-6 border-border">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-primary truncate">
              Editing: {editingUser.full_name}
            </h2>

            {/* Toggle Switch Panel */}
            <label className="flex items-center justify-between md:justify-start gap-3 cursor-pointer bg-red-50 text-red-600 px-4 py-2 rounded-lg border border-red-100 w-full md:w-auto select-none">
              <span className="font-bold text-sm">Hide Profile from Public Feed</span>
              <input
                type="checkbox"
                name="is_hidden"
                checked={formData.is_hidden}
                onChange={handleInputChange}
                className="w-5 h-5 text-primary flex-shrink-0"
              />
            </label>
          </div>

          {/* Form Structure - Multi-column fallback layouts */}
          <form onSubmit={handleSaveUser} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {editableFields.filter(field => hasPermission('users.view_contact') || !contactFields.has(field)).map(field => (
                <div key={field}>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-text/50 mb-1">{field.replace(/_/g, ' ')}</label>
                  {textAreaFields.has(field) ? (
                    <textarea
                      name={field}
                      value={formData[field] || ''}
                      onChange={handleInputChange}
                      rows={field === 'address' ? 2 : 3}
                      className="w-full p-2 border border-border rounded-lg bg-cream dark:bg-primary-dark dark:border-gray-700 dark:text-white focus:outline-primary focus:ring-2 focus:ring-primary text-sm"
                    />
                  ) : field === 'gender' || field === 'complexion' ? (
                    <select
                      name={field}
                      value={formData[field] || ''}
                      onChange={handleInputChange}
                      className="w-full p-2 border border-border rounded-lg bg-cream dark:bg-primary-dark dark:border-gray-700 dark:text-white focus:outline-primary focus:ring-2 focus:ring-primary text-sm"
                    >
                      <option value="">Not specified</option>
                      {(field === 'gender'
                        ? [['male', 'Male'], ['female', 'Female']]
                        : [['Fair', 'Fair'], ['Wheatish', 'Wheatish'], ['Dusky', 'Dusky'], ['Dark', 'Dark']]
                      ).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  ) : (
                    <input
                      type={field === 'date_of_birth' ? 'date' : field === 'time_of_birth' ? 'time' : numberFields.has(field) ? 'number' : 'text'}
                      name={field}
                      value={formData[field] || ''}
                      onChange={handleInputChange}
                      className="w-full p-2 border border-border rounded-lg bg-cream dark:bg-primary-dark dark:border-gray-700 dark:text-white focus:outline-primary focus:ring-2 focus:ring-primary text-sm"
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={isSaving} className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary-dark transition-all disabled:opacity-50">{isSaving ? 'Saving...' : 'Save Master Record'}</button>
            </div>
          </form>
        </div>

        {/* Photo Management Section Card */}
        <div className="bg-white rounded-xl shadow-sm border border-border p-4 sm:p-6 mt-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 mb-6 border-border">
            <h3 className="text-lg font-serif font-bold text-primary">Manage Photos</h3>
            <p className="text-xs text-text/50">New uploads remain private until approved by staff.</p>
            <div>
              <input type="file" accept="image/*" id="admin-photo-upload" className="hidden" onChange={handleAdminPhotoUpload} />
              <label htmlFor="admin-photo-upload" className="cursor-pointer inline-flex items-center justify-center w-full sm:w-auto px-4 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary-dark transition-colors shadow">
                {isUploading ? 'Uploading...' : '+ Add Photo for User'}
              </label>
            </div>
          </div>

          {/* Grid changes from 2 columns on mobile to 4 on desktop dynamically */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {editingUser.album && editingUser.album.map((url, idx) => {
              const isProfilePic = url === editingUser.profile_picture;
              const isPending = editingUser.pending_photos?.includes(url);
              return (
                <div key={idx} className={`relative group aspect-square rounded-xl overflow-hidden border-4 transition-all ${isProfilePic ? 'border-primary' : 'border-border'}`}>
                  <img src={url} alt="User Album" className="w-full h-full object-cover" />
                  {isProfilePic && <span className="absolute top-2 left-2 bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">Main Pic</span>}
                  {isPending && <span className="absolute bottom-2 left-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">Pending Approval</span>}

                  {/* Overlay Interaction Layer */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col justify-center items-center gap-2 transition-opacity duration-200">
                    {!isProfilePic && !isPending && (
                      <button onClick={() => handlePhotoAction(url, 'set-profile')} className="text-xs bg-white text-text font-bold px-3 py-1.5 rounded shadow hover:bg-cream transition">Set Main</button>
                    )}
                    <button onClick={() => handlePhotoAction(url, 'move-to-id-proof')} className="text-xs bg-amber-500 text-white font-bold px-3 py-1.5 rounded shadow hover:bg-amber-600 transition">Move to ID Proof</button>
                    <button onClick={() => handlePhotoAction(url, 'delete')} className="text-xs bg-red-600 text-white font-bold px-3 py-1.5 rounded shadow hover:bg-red-700 transition">Delete</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ID Proofs Section Card (Admin Only) */}
        <div className="bg-white rounded-xl shadow-sm border border-border p-4 sm:p-6 mt-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 mb-6 border-border">
            <h3 className="text-lg font-serif font-bold text-primary">Uploaded ID Proofs</h3>
            <div>
              <input type="file" accept="image/*" id="admin-id-proof-upload" className="hidden" onChange={handleAdminIdProofUpload} />
              <label htmlFor="admin-id-proof-upload" className="cursor-pointer inline-flex items-center justify-center w-full sm:w-auto px-4 py-2 bg-red-600 text-white text-sm font-bold rounded-lg hover:bg-red-700 transition-colors shadow">
                {isUploading ? 'Uploading...' : '+ Add ID Proof'}
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {editingUser.id_proofs && editingUser.id_proofs.map((proof) => (
              <div key={proof.id} className="relative group aspect-square rounded-xl overflow-hidden border-2 border-red-500/50">
                <AdminIdProofImage proof={proof} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col justify-center items-center gap-2 transition-opacity duration-200">
                  <button onClick={() => handleIdProofAction(proof.id, 'delete-id-proof')} className="text-xs bg-red-600 text-white font-bold px-3 py-1.5 rounded shadow hover:bg-red-700 transition">Delete</button>
                </div>
              </div>
            ))}
            {(!editingUser.id_proofs || editingUser.id_proofs.length === 0) && (
              <div className="col-span-full text-center py-8 text-text/50">
                <p className="text-sm">No ID proofs uploaded yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW 2: THE USER LIST (DEFAULT)
  // ==========================================
  return (
    <div className="max-w-6xl mx-auto p-3 sm:p-6 space-y-5 sm:space-y-6">
      <div className="mb-5 sm:mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-primary">Verified User Management</h1>
        <div className="flex flex-wrap gap-3">
        {hasPermission('users.create') && <Link to="/admin/create-user" className="inline-flex min-h-11 items-center justify-center px-3 sm:px-4 py-2 text-center text-sm sm:text-base bg-primary text-white font-bold rounded-lg hover:bg-primary-dark transition shadow">
          + Create Profile
        </Link>}
        {hasPermission('users.export') && <button
          onClick={handleDownloadPdf}
          disabled={isDownloading}
          className="inline-flex min-h-11 items-center justify-center px-3 sm:px-4 py-2 text-center text-sm sm:text-base bg-gold text-primary font-bold rounded-lg hover:bg-gold-dark transition shadow disabled:opacity-50"
        >
          {isDownloading ? 'Generating...' : '⬇ Download PDF'}
        </button>}
      </div>
      </div>

      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name, email, username, location..."
          className="w-full rounded-lg border border-border bg-white px-4 py-2.5 pl-10 text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
        />
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text/40"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
      </div>
      <label className="flex items-center gap-2 text-sm text-text/70">
        <input
          type="checkbox"
          checked={showInactive}
          onChange={event => setShowInactive(event.target.checked)}
          className="h-4 w-4 accent-primary"
        />
        Include deactivated profiles
      </label>

      <div className="space-y-3 md:hidden">
        {filteredUsers.length === 0 ? (
          <div className="rounded-xl bg-white p-8 text-center text-text/60 shadow-sm border border-border">
            No users match your search.
          </div>
        ) : (
          filteredUsers.map(user => (
            <article key={user.id} className="rounded-xl bg-white p-4 shadow-sm border border-border">
              <div className="flex min-w-0 items-center gap-3">
                <img src={user.profile_picture || 'https://via.placeholder.com/50'} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-primary">{user.full_name}</p>
                  <p className="truncate text-xs text-text/50">{user.email || user.phone_number || 'Contact details restricted'}</p>
                </div>
                {!user.is_active ? (
                  <span className="shrink-0 rounded bg-gray-200 px-2 py-1 text-xs font-bold text-gray-700">Deactivated</span>
                ) : user.is_hidden ? (
                  <span className="shrink-0 rounded bg-red-100 px-2 py-1 text-xs font-bold text-red-700">Hidden</span>
                ) : (
                  <span className="shrink-0 rounded bg-green-100 px-2 py-1 text-xs font-bold text-green-700">Active</span>
                )}
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-border pt-3 text-sm">
                <div className="min-w-0">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-text/50">BSS ID</dt>
                  <dd className="mt-1 truncate font-mono font-bold text-primary">{user.username}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-text/50">Location</dt>
                  <dd className="mt-1 truncate text-text/70">{user.location || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-text/50">Visibility</dt>
                  <dd className="mt-1">
                    {(() => {
                      if (!user.visibility_expires_at) return <span className="text-text/50">No expiry</span>;
                      const days = Math.floor((new Date(user.visibility_expires_at) - new Date()) / (1000 * 60 * 60 * 24));
                      if (days < 0) return <span className="font-bold text-red-600">Expired</span>;
                      if (days < 30) return <span className="font-bold text-orange-600">{days}d left</span>;
                      return <span className="text-green-600">{days}d</span>;
                    })()}
                  </dd>
                </div>
                <div className="flex flex-col gap-2">
                  {hasPermission('admin_users.reset_password') && user.is_active && <button
                    onClick={() => handleResetPassword(user)}
                    className="min-h-11 w-full rounded-lg bg-amber-600 text-white text-sm font-bold transition hover:bg-amber-700"
                  >
                    Reset Password
                  </button>}
                  {hasPermission('users.edit') && user.is_active && <button
                    onClick={() => openEditor(user)}
                    className="min-h-11 w-full rounded-lg border border-border px-3 py-2 text-sm font-bold transition hover:bg-cream"
                  >
                    Manage User
                  </button>}
                  {hasPermission('users.delete') && (user.is_active ? (
                    <button
                      onClick={() => deactivateUser(user)}
                      className="min-h-11 w-full rounded-lg border border-red-200 px-3 py-2 text-sm font-bold text-red-700 transition hover:bg-red-50"
                    >
                      Deactivate
                    </button>
                  ) : (
                    <button
                      onClick={() => reactivateUser(user)}
                      className="min-h-11 w-full rounded-lg border border-green-200 px-3 py-2 text-sm font-bold text-green-700 transition hover:bg-green-50"
                    >
                      Reactivate
                    </button>
                  ))}
                </div>
              </dl>
            </article>
          ))
        )}
      </div>

    <div className="hidden overflow-hidden rounded-xl bg-white shadow-sm border border-border md:block">
      <div className="overflow-x-auto">
        <table className="w-full text-left whitespace-nowrap">
          <thead className="bg-cream text-text/50 text-sm uppercase">
            <tr>
              <th className="p-4">User</th>
              <th className="p-4">BSS ID</th>
              <th className="p-4">Location</th>
              <th className="p-4">Visibility</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-10 text-center text-text/60">
                  No users match your search.
                </td>
              </tr>
            ) : (
              filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-cream transition">
                  <td className="p-4 flex items-center gap-3">
                    <img src={user.profile_picture || 'https://via.placeholder.com/50'} alt="Avatar" className="w-10 h-10 rounded-full object-cover" />
                    <div>
                      <p className="font-bold text-primary">{user.full_name}</p>
                      <p className="text-xs text-text/50">{user.email || user.phone_number || 'Contact details restricted'}</p>
                    </div>
                  </td>
                  <td className="p-4 font-mono text-sm font-bold text-primary">{user.username}</td>
                  <td className="p-4 text-sm text-text/70">{user.location || 'N/A'}</td>
                  <td className="p-4 text-sm">
                    {(() => {
                      if (!user.visibility_expires_at) return <span className="text-text/50">No expiry</span>;
                      const now = new Date();
                      const exp = new Date(user.visibility_expires_at);
                      const days = Math.floor((exp - now) / (1000*60*60*24));
                      if (days < 0) return <span className="text-red-600 font-bold">Expired</span>;
                      if (days < 30) return <span className="text-orange-600 font-bold">{days}d left</span>;
                      return <span className="text-green-600">{days}d</span>;
                    })()}
                  </td>
                  <td className="p-4">
                    {!user.is_active ? (
                      <span className="bg-gray-200 text-gray-700 text-xs font-bold px-2 py-1 rounded">Deactivated</span>
                    ) : user.is_hidden ? (
                      <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded">Hidden</span>
                    ) : (
                      <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded">Active</span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex gap-2 justify-end">
                      {hasPermission('admin_users.reset_password') && user.is_active && <button
                        onClick={() => handleResetPassword(user)}
                        className="px-4 py-2 bg-amber-600 text-white text-sm font-bold rounded-lg hover:bg-amber-700 transition"
                      >
                        Reset Password
                      </button>}
                      {hasPermission('users.edit') && user.is_active && <button
                        onClick={() => openEditor(user)}
                        className="px-4 py-2 border border-border text-sm font-bold rounded-lg hover:bg-cream transition"
                      >
                        Manage User
                      </button>}
                      {hasPermission('users.delete') && (user.is_active ? (
                        <button
                          onClick={() => deactivateUser(user)}
                          className="px-4 py-2 border border-red-200 text-sm font-bold text-red-700 rounded-lg hover:bg-red-50 transition"
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          onClick={() => reactivateUser(user)}
                          className="px-4 py-2 border border-green-200 text-sm font-bold text-green-700 rounded-lg hover:bg-green-50 transition"
                        >
                          Reactivate
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>

    {/* Password Reset Modal */}
    {resetPasswordUser && (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
          <h2 className="text-xl font-serif font-bold text-primary mb-4">
            {resetResult ? 'Password Reset Successful' : 'Reset Password'}
          </h2>
          
          {resetResult ? (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 font-medium">Password reset successfully!</p>
                <p className="text-sm text-green-700 mt-1">
                  User: {resetResult.user.first_name} {resetResult.user.last_name} ({resetResult.user.username})
                </p>
              </div>
              
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-amber-800 font-medium mb-2">Temporary Password (show once):</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={resetResult.temp_password}
                    readOnly
                    className="flex-1 font-mono text-sm bg-white border border-amber-300 rounded px-3 py-2"
                  />
                  <button
                    onClick={copyResetPassword}
                    className="bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition-colors whitespace-nowrap"
                  >
                    Copy
                  </button>
                </div>
                <p className="text-xs text-amber-700 mt-2">
                  Share this password securely. The user must change it on next login.
                </p>
              </div>
              
              <button
                onClick={closeResetModal}
                className="w-full bg-primary text-white py-2 rounded-lg hover:bg-primary-dark transition-colors"
              >
                Done
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-text/70">
                Are you sure you want to reset the password for <strong>{resetPasswordUser.full_name}</strong> ({resetPasswordUser.username})?
              </p>
              <p className="text-sm text-amber-700">
                A temporary password will be generated. The user must change it on next login.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={closeResetModal}
                  className="flex-1 border border-border text-text py-2 rounded-lg hover:bg-cream transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleResetSubmit}
                  disabled={resetting}
                  className="flex-1 bg-amber-600 text-white py-2 rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-50"
                >
                  {resetting ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    )}
  </div>
  );
}