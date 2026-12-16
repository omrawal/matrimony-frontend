import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '../hooks/usePermissions';
import { API_URL } from '../utils/api';

export default function AdminVerifications() {
  const { isAdmin, loading } = useAdminAuth();
  const [verifications, setVerifications] = useState([]);
  const [loadingVerifications, setLoadingVerifications] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (isAdmin) {
      fetchVerifications();
    }
  }, [isAdmin]);

  const fetchVerifications = async () => {
    setLoadingVerifications(true);
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/pending-verifications/`, {
        headers: { Authorization: `Token ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setVerifications(data.map(user => ({
          ...user,
          selectedPhotos: [...user.profile_photos],
        })));
      }
    } catch (err) {
      console.error('Error fetching verifications:', err);
    } finally {
      setLoadingVerifications(false);
    }
  };

  const handleVerify = async (userId, action) => {
    const user = verifications.find(item => item.id === userId);
    if (action === 'approve' && (!user || user.selectedPhotos.length === 0)) {
      window.alert('Select at least one profile photo to approve.');
      return;
    }

    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/verify-user/${userId}/`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`
        },
        body: JSON.stringify({
          action,
          approved_photos: action === 'approve' ? user.selectedPhotos : [],
        })
      });
      if (!res.ok) throw new Error('Unable to update profile approval.');
      fetchVerifications();
    } catch (err) {
      console.error('Error verifying user:', err);
      window.alert(err.message || 'Unable to update profile approval.');
    }
  };

  const togglePhotoSelection = (userId, photoUrl) => {
    setVerifications(current => current.map(user => {
      if (user.id !== userId) return user;
      const selectedPhotos = user.selectedPhotos.includes(photoUrl)
        ? user.selectedPhotos.filter(url => url !== photoUrl)
        : [...user.selectedPhotos, photoUrl];
      return { ...user, selectedPhotos };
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
        <h1 className="text-2xl font-serif font-bold text-primary mb-6">Pending Verifications</h1>
        
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search by name, email, or BSS ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-2 border border-border rounded-lg"
          />
        </div>
        
        {loadingVerifications ? (
          <div className="min-h-screen bg-cream flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr>
                  <th className="text-left p-2 bg-primary text-white">Name</th>
                  <th className="text-left p-2 bg-primary text-white">Email</th>
                  <th className="text-left p-2 bg-primary text-white">BSS ID</th>
                  <th className="text-left p-2 bg-primary text-white">Submitted</th>
                  <th className="text-left p-2 bg-primary text-white">Photos to approve</th>
                  <th className="text-left p-2 bg-primary text-white">Actions</th>
                </tr>
              </thead>
              <tbody>
                {verifications
                  .filter(v => 
                    (v.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (v.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (v.username || '').toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map(v => (
                    <tr key={v.id} className="border-b border-border/50">
                      <td className="p-2">{v.full_name}</td>
                      <td className="p-2">{v.email}</td>
                      <td className="p-2">{v.username}</td>
                      <td className="p-2">{new Date(v.created_at).toLocaleDateString()}</td>
                      <td className="p-2">
                        {v.profile_photos.length ? (
                          <div className="flex flex-wrap gap-2">
                            {v.profile_photos.map((url, index) => (
                              <label key={`${v.id}-${index}`} className="relative cursor-pointer">
                                <img src={url} alt={`Profile photo ${index + 1}`} className="h-16 w-16 rounded object-cover" />
                                <input
                                  type="checkbox"
                                  checked={v.selectedPhotos.includes(url)}
                                  onChange={() => togglePhotoSelection(v.id, url)}
                                  className="absolute left-1 top-1 h-4 w-4 accent-green-600"
                                />
                              </label>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-text/50">No pending photos</span>
                        )}
                        <p className="mt-1 text-xs text-text/50">Checked photos are approved; unchecked photos are removed.</p>
                      </td>
                      <td className="p-2 space-x-2">
                        <button
                          onClick={() => handleVerify(v.id, 'approve')}
                          className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition-colors"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleVerify(v.id, 'reject')}
                          className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition-colors"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
  );
}