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
        setVerifications(data);
      }
    } catch (err) {
      console.error('Error fetching verifications:', err);
    } finally {
      setLoadingVerifications(false);
    }
  };

  const handleVerify = async (userId, action) => {
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/verify-user/${userId}/`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`
        },
        body: JSON.stringify({ action })
      });
      if (res.ok) {
        fetchVerifications();
      }
    } catch (err) {
      console.error('Error verifying user:', err);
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
                  <th className="text-left p-2 bg-primary text-white">Actions</th>
                </tr>
              </thead>
              <tbody>
                {verifications
                  .filter(v => 
                    v.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    v.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    v.username.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map(v => (
                    <tr key={v.id} className="border-b border-border/50">
                      <td className="p-2">{v.full_name}</td>
                      <td className="p-2">{v.email}</td>
                      <td className="p-2">{v.username}</td>
                      <td className="p-2">{new Date(v.created_at).toLocaleDateString()}</td>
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