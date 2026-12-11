import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '../hooks/usePermissions';
import { API_URL } from '../utils/api';

export default function AdminReports() {
  const { isAdmin, loading } = useAdminAuth();
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    if (isAdmin) {
      fetchReports();
    }
  }, [isAdmin]);

  const fetchReports = async () => {
    setLoadingReports(true);
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/reports/`, {
        headers: { Authorization: `Token ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setReports(data);
      }
    } catch (err) {
      console.error('Error fetching reports:', err);
    } finally {
      setLoadingReports(false);
    }
  };

  const handleResolve = async (reportId, action) => {
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/reports/${reportId}/${action}/`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`
        }
      });
      if (res.ok) {
        fetchReports();
      }
    } catch (err) {
      console.error('Error resolving report:', err);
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
        <h1 className="text-2xl font-serif font-bold text-primary mb-6">Reports</h1>
        
        <div className="mb-6 flex gap-4">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="p-2 border border-border rounded-lg"
          >
            <option value="all">All</option>
            <option value="pending">Pending</option>
            <option value="resolved">Resolved</option>
            <option value="dismissed">Dismissed</option>
          </select>
          <input
            type="text"
            placeholder="Search by reporter or reported user..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-2 border border-border rounded-lg"
          />
        </div>
        
        {loadingReports ? (
          <div className="min-h-screen bg-cream flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr>
                  <th className="text-left p-2 bg-primary text-white">Reporter</th>
                  <th className="text-left p-2 bg-primary text-white">Reported User</th>
                  <th className="text-left p-2 bg-primary text-white">Reason</th>
                  <th className="text-left p-2 bg-primary text-white">Status</th>
                  <th className="text-left p-2 bg-primary text-white">Created</th>
                  <th className="text-left p-2 bg-primary text-white">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports
                  .filter(r => {
                    const matchesSearch = 
                      r.reporter_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      r.reported_user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      r.reason.toLowerCase().includes(searchTerm.toLowerCase());
                    const matchesStatus = filterStatus === 'all' || r.status === filterStatus;
                    return matchesSearch && matchesStatus;
                  })
                  .map(r => (
                    <tr key={r.id} className="border-b border-border/50">
                      <td className="p-2">{r.reporter_name}</td>
                      <td className="p-2">{r.reported_user_name}</td>
                      <td className="p-2 max-w-xs truncate">{r.reason}</td>
                      <td className="p-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          r.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          r.status === 'resolved' ? 'bg-green-100 text-green-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="p-2">{new Date(r.created_at).toLocaleDateString()}</td>
                      <td className="p-2 space-x-2">
                        {r.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleResolve(r.id, 'resolve')}
                              className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition-colors text-sm"
                            >
                              Resolve
                            </button>
                            <button
                              onClick={() => handleResolve(r.id, 'dismiss')}
                              className="bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700 transition-colors text-sm"
                            >
                              Dismiss
                            </button>
                          </>
                        )}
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