import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '../hooks/usePermissions';
import { API_URL } from '../utils/api';

export default function AdminPhotos() {
  const { isAdmin, loading } = useAdminAuth();
  const [photos, setPhotos] = useState([]);
  const [loadingPhotos, setLoadingPhotos] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('pending');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isAdmin) {
      fetchPhotos();
    }
  }, [isAdmin, filterStatus]);

  const fetchPhotos = async () => {
    setLoadingPhotos(true);
    setErrorMessage('');
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const params = new URLSearchParams({ status: filterStatus });
      const res = await fetch(`${API_URL}/admin/photos/pending/?${params}`, {
        headers: { Authorization: `Token ${token}` }
      });
      if (!res.ok) throw new Error('Failed to load photos for moderation.');
      setPhotos(await res.json());
    } catch (err) {
      console.error('Error fetching photos:', err);
      setErrorMessage(err.message || 'Failed to load photos for moderation.');
    } finally {
      setLoadingPhotos(false);
    }
  };

  const handleModerate = async (photoId, action) => {
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/photos/${photoId}/moderate/`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`
        },
        body: JSON.stringify({ action })
      });
      if (!res.ok) throw new Error(`Failed to ${action} photo.`);
      await fetchPhotos();
    } catch (err) {
      console.error('Error moderating photo:', err);
      setErrorMessage(err.message || 'Failed to update photo moderation.');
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
        <h1 className="text-2xl font-serif font-bold text-primary mb-6">Photo Moderation</h1>
        
        <div className="mb-6 flex gap-4">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="p-2 border border-border rounded-lg"
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <input
            type="text"
            placeholder="Search by user name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-2 border border-border rounded-lg"
          />
        </div>
        
        {errorMessage && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {loadingPhotos ? (
          <div className="min-h-screen bg-cream flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {photos
              .filter(p => 
                (p.user_full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (p.user_email || '').toLowerCase().includes(searchTerm.toLowerCase())
              )
              .map(p => (
                <div key={p.id} className="bg-white rounded-xl border border-border overflow-hidden">
                  <img 
                    src={p.image_url} 
                    alt="User photo" 
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-3">
                    <p className="font-bold text-primary text-sm">{p.user_full_name}</p>
                    <p className="text-xs text-text/50">{p.user_email}</p>
                    <p className="text-xs text-text/50 mt-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        p.moderation_status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        p.moderation_status === 'approved' ? 'bg-green-100 text-green-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {p.moderation_status}
                      </span>
                    </p>
                    {p.moderation_status === 'pending' && (
                      <div className="mt-2 flex gap-2">
                        <button
                          onClick={() => handleModerate(p.id, 'approve')}
                          className="flex-1 bg-green-600 text-white py-1 rounded text-sm hover:bg-green-700 transition-colors"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleModerate(p.id, 'reject')}
                          className="flex-1 bg-red-600 text-white py-1 rounded text-sm hover:bg-red-700 transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
  );
}