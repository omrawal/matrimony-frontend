import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../utils/api';
import AdminIdProofImage from '../components/AdminIdProofImage';
import { usePermissions } from '../hooks/usePermissions';

export default function AdminDashboard() {
  const { hasPermission, loading: permissionsLoading } = usePermissions();
  const [pendingUsers, setPendingUsers] = useState([]);
  const [pendingPhotoCount, setPendingPhotoCount] = useState(0);
  const [renewalCount, setRenewalCount] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Lightbox State
  const [lightboxImg, setLightboxImg] = useState(null);

  const fetchPendingUsers = async () => {
    const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_URL}/admin/pending-verifications/`, {
        headers: { Authorization: `Token ${token}` }
      });
      
      // Inject 'selectedPhotos' into the data so all photos are ticked by default
      const usersWithSelections = res.data.map(u => ({
        ...u,
        selectedPhotos: [...u.profile_photos]
      }));
      
      setPendingUsers(usersWithSelections);
    } catch (err) {
      console.error("Failed to fetch verifications.", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (permissionsLoading) return;
    if (hasPermission('verifications.view')) {
      fetchPendingUsers();
    } else {
      setLoading(false);
    }
    fetchRenewalCount();
    fetchPendingPhotoCount();
  }, [permissionsLoading, hasPermission]);

  const fetchRenewalCount = async () => {
    const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_URL}/admin/renewal-pending/`, {
        headers: { Authorization: `Token ${token}` }
      });
      setRenewalCount(res.data.length);
    } catch (err) {
      console.error('Failed to fetch renewal count', err);
    }
  };

  const fetchPendingPhotoCount = async () => {
    const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_URL}/admin/photos/pending/`, {
        headers: { Authorization: `Token ${token}` }
      });
      setPendingPhotoCount(res.data.length);
    } catch (err) {
      console.error('Failed to fetch pending photo count', err);
    }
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
      alert('Failed to download PDF.');
      console.error('PDF download failed:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  // Toggle Checkbox Logic
  const togglePhotoSelection = (userId, photoUrl) => {
    setPendingUsers(prev => prev.map(user => {
      if (user.id === userId) {
        const isSelected = user.selectedPhotos.includes(photoUrl);
        return {
          ...user,
          selectedPhotos: isSelected 
            ? user.selectedPhotos.filter(url => url !== photoUrl) // Remove if ticked
            : [...user.selectedPhotos, photoUrl]                  // Add if unticked
        };
      }
      return user;
    }));
  };

  const handleAction = async (user, action) => {
    if (!window.confirm(`Are you sure you want to ${action} this user?`)) return;
    
    // Ensure they didn't un-tick absolutely everything on approval
    if (action === 'approve' && user.selectedPhotos.length === 0) {
      alert("You must approve at least one photo.");
      return;
    }

    const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
    try {
      await axios.post(`${API_URL}/admin/verify-user/${user.id}/`, { 
        action: action,
        approved_photos: action === 'approve' ? user.selectedPhotos : [] 
      }, { 
        headers: { Authorization: `Token ${token}` } 
      });
      
      setPendingUsers(pendingUsers.filter(u => u.id !== user.id));
    } catch (err) {
      alert("Action failed.");
    }
  };

  // Helper to force image download directly to the admin's computer
  const forceDownload = async (url) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `Verification_Doc_${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      alert("Failed to download image.");
    }
  };

  if (loading) return <div className="p-10 text-center text-text/60">Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-primary">Admin Verification Dashboard</h1>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/users" className="px-4 py-2 rounded-lg border-2 border-primary text-primary font-medium hover:bg-primary/5 transition-all">
            Manage Users
          </Link>
          {hasPermission('users.create') && <Link to="/admin/create-user" className="px-4 py-2 rounded-lg bg-primary text-white font-medium hover:bg-primary-dark transition-all">
            + Create Profile
          </Link>}
          {hasPermission('users.export') && <button
            onClick={handleDownloadPdf}
            disabled={isDownloading}
            className="px-4 py-2 rounded-lg bg-gold text-primary font-medium hover:bg-gold-dark transition-all disabled:opacity-50"
          >
            {isDownloading ? 'Generating...' : '⬇ PDF'}
          </button>}
        </div>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="text-sm text-text/60 mb-2">Pending Verifications</div>
          <div className="text-3xl font-serif font-bold text-primary">{pendingUsers.length}</div>
          <Link to="/admin" className="text-xs text-primary hover:text-primary-dark mt-2 inline-block">Review Now →</Link>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="text-sm text-text/60 mb-2">Renewal Pending</div>
          <div className="text-3xl font-serif font-bold text-gold">{renewalCount}</div>
          <Link to="/admin/renewals" className="text-xs text-primary hover:text-primary-dark mt-2 inline-block">Manage Renewals →</Link>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="text-sm text-text/60 mb-2">Photos Awaiting Approval</div>
          <div className="text-3xl font-serif font-bold text-primary">{pendingPhotoCount}</div>
          <Link to="/admin/photos" className="text-xs text-primary hover:text-primary-dark mt-2 inline-block">Review Photos →</Link>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="text-sm text-text/60 mb-2">Quick Actions</div>
          <div className="flex flex-wrap gap-2 mt-3">
            <Link to="/admin/users" className="text-xs px-3 py-1.5 rounded-lg border-2 border-primary text-primary hover:bg-primary/5 transition">Manage Users</Link>
            {hasPermission('users.create') && <Link to="/admin/create-user" className="text-xs px-3 py-1.5 rounded-lg bg-primary text-white hover:bg-primary-dark transition">+ Create Profile</Link>}
            {hasPermission('users.export') && <button
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="text-xs px-3 py-1.5 rounded-lg bg-gold text-primary hover:bg-gold-dark transition disabled:opacity-50"
            >
              {isDownloading ? 'Generating...' : '⬇ PDF'}
            </button>}
          </div>
        </div>
      </div>
      
      {!hasPermission('verifications.view') ? (
        <div className="bg-white rounded-xl shadow-sm border border-border p-8 text-center text-text/60">
          Verification review permission is required to view pending profiles.
        </div>
      ) : pendingUsers.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-border p-8 text-center text-text/60">
          No pending verifications at the moment.
        </div>
      ) : (
        <div className="space-y-6">
          {pendingUsers.map(user => (
            <div key={user.id} className="bg-white rounded-xl shadow-sm border border-border p-6 flex flex-col md:flex-row gap-6">
              
              <div className="md:w-1/3 space-y-4">
                <div>
                  <h3 className="text-xl font-serif font-bold text-primary">{user.full_name}</h3>
                  <p className="text-text/60 text-sm">{user.email}</p>
                  <p className="text-text/60 text-sm capitalize">Gender: {user.gender}</p>
                </div>
                
                <div className="flex flex-wrap gap-3 pt-4">
                  <Link
                    to={`/admin/verifications?review=${encodeURIComponent(user.id)}`}
                    className="min-w-32 flex-1 rounded-lg border border-primary py-2 text-center font-semibold text-primary transition hover:bg-primary/5"
                  >
                    Review Details
                  </Link>
                  {hasPermission('verifications.approve') && (
                    <button
                      onClick={() => handleAction(user, 'approve')}
                      className="min-w-32 flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-semibold transition"
                    >
                      Approve Selected
                    </button>
                  )}
                  {hasPermission('verifications.reject') && (
                    <button
                      onClick={() => handleAction(user, 'reject')}
                      className="min-w-32 flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-semibold transition"
                    >
                      Reject
                    </button>
                  )}
                </div>
              </div>

              <div className="md:w-2/3 grid grid-cols-2 gap-4">
                {/* Profile Photos Column (With Checkboxes) */}
                <div>
                  <h4 className="font-semibold text-sm mb-2 text-text/50 uppercase">
                    Select Profile Photos
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {user.profile_photos.map((url, idx) => {
                      const isSelected = user.selectedPhotos.includes(url);
                      return (
                        <div key={idx} className="relative group rounded overflow-hidden cursor-pointer">
                          <img 
                            src={url} 
                            alt="Profile" 
                            onClick={() => setLightboxImg(url)}
                            className={`w-full h-32 object-cover transition ${isSelected ? 'opacity-100' : 'opacity-40 grayscale'}`} 
                          />
                          
                          {/* Checkbox Overlay */}
                          <div 
                            onClick={() => togglePhotoSelection(user.id, url)}
                            className="absolute top-2 left-2 w-6 h-6 bg-white rounded flex items-center justify-center border-2 border-border shadow hover:scale-110 transition"
                          >
                            {isSelected && <span className="text-green-600 font-bold">✓</span>}
                          </div>

                          {/* Hover Enlarge Hint */}
                          <div 
                            onClick={() => setLightboxImg(url)}
                            className="absolute bottom-2 right-2 p-1 bg-black/60 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition"
                          >
                            🔍 Expand
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* ID Proofs Column (Read/Download Only) */}
                <div>
                  <h4 className="font-semibold text-sm mb-2 text-text/50 uppercase">Secure ID Proofs</h4>
                  <div className="grid grid-cols-1 gap-2">
                    {user.id_proofs.map((proof) => (
                      <div key={proof.id} className="relative group rounded overflow-hidden cursor-pointer border-2 border-red-500/50">
                        <AdminIdProofImage
                          proof={proof}
                          onClick={setLightboxImg}
                          className="w-full h-32 object-cover"
                        />
                         <div 
                            onClick={() => setLightboxImg(url)}
                            className="absolute bottom-2 right-2 p-1 bg-black/60 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition"
                          >
                            🔍 Expand
                          </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}

      {/* --- LIGHTBOX MODAL --- */}
      {lightboxImg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
          <div className="relative max-w-4xl w-full flex flex-col items-center">
            
            {/* Close Button */}
            <button 
              onClick={() => setLightboxImg(null)}
              className="absolute -top-10 right-0 text-white hover:text-gray-300 text-3xl font-bold"
            >
              ×
            </button>
            
            {/* Download Button */}
            <button 
              onClick={() => forceDownload(lightboxImg)}
              className="absolute -top-10 left-0 bg-primary hover:bg-primary-dark text-white px-4 py-1 rounded shadow"
            >
              ⬇ Download Image
            </button>

            {/* The Image */}
            <img 
              src={lightboxImg} 
              alt="Enlarged Document" 
              className="max-h-[85vh] w-auto object-contain rounded" 
            />
          </div>
        </div>
      )}
    </div>
  );
}