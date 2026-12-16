import { useState, useEffect } from 'react';
import { useAdminAuth } from '../hooks/usePermissions';
import { API_URL } from '../utils/api';

export default function AdminAuditLogs() {
  const { isAdmin, loading } = useAdminAuth();
  const [logs, setLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    scope: 'milestones',
    event_type: '',
    action: '',
    resource_type: '',
    admin_user: '',
    start_date: '',
    end_date: '',
    participant: '',
  });

  useEffect(() => {
    if (!isAdmin) return undefined;
    let active = true;
    const loadLogs = async () => {
      try {
        const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
        const params = new URLSearchParams({ page: page.toString() });
        Object.entries(filters).forEach(([key, value]) => {
          if (value) params.append(key, value);
        });
        const res = await fetch(`${API_URL}/admin/audit-logs/?${params.toString()}`, {
          headers: { Authorization: `Token ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          if (active) {
            setLogs(data.results || data);
            setTotalPages(Math.ceil((data.count || data.length) / 20));
          }
        }
      } catch (err) {
        if (active) console.error('Error fetching audit logs:', err);
      } finally {
        if (active) setLoadingLogs(false);
      }
    };
    loadLogs();
    return () => {
      active = false;
    };
  }, [isAdmin, page, filters]);

  const handleFilterChange = (key, value) => {
    setLoadingLogs(true);
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const formatAction = (action) => {
    const colors = {
      create: 'bg-green-100 text-green-700',
      update: 'bg-blue-100 text-blue-700',
      delete: 'bg-red-100 text-red-700',
      view: 'bg-gray-100 text-gray-700',
      export: 'bg-purple-100 text-purple-700',
      login: 'bg-indigo-100 text-indigo-700',
      logout: 'bg-indigo-100 text-indigo-700',
      password_reset: 'bg-orange-100 text-orange-700',
      permission_change: 'bg-pink-100 text-pink-700',
      group_assignment: 'bg-teal-100 text-teal-700',
    };
    return colors[action] || 'bg-gray-100 text-gray-700';
  };

  const eventLabels = {
    profile_registered: 'Profile registered',
    profile_view: 'Profile viewed',
    contact_view: 'Contact details viewed',
    profile_edited: 'Profile edited by user',
    profile_approved: 'Profile approved',
    profile_rejected: 'Profile rejected',
    profile_visibility_changed: 'Visibility changed',
    profile_renewed: 'Profile renewed',
    profile_shortlisted: 'Profile shortlisted',
    profile_unshortlisted: 'Profile removed from shortlist',
    profile_edited_by_admin: 'Profile edited by admin/staff',
    profile_deleted: 'Profile deleted',
    profile_photo_uploaded: 'Profile photo uploaded',
    profile_photo_deleted: 'Profile photo deleted',
    profile_picture_changed: 'Profile picture changed',
    profile_photo_approved: 'Profile photo approved',
    profile_photo_rejected: 'Profile photo rejected',
    profile_photo_moved_to_id_proof: 'Photo moved to ID proofs',
    id_proof_uploaded: 'ID proof uploaded',
    id_proof_submitted: 'ID proof submitted for review',
    id_proof_deleted: 'ID proof deleted',
    interest_sent: 'Interest sent',
    interest_accepted: 'Interest accepted · mutual match created',
    interest_ignored: 'Interest request quietly ignored',
    interest_withdrawn: 'Interest request withdrawn',
    legacy_shortlist: 'Shortlist activity (older entry)',
  };

  const getEventLabel = (log) => {
    if (log.resource_type === 'shortlist' && !log.metadata?.event_type) {
      return eventLabels.legacy_shortlist;
    }
    return eventLabels[log.metadata?.event_type];
  };

  const getTargetResourceLabel = (log) => {
    const targetId = log.metadata?.target_user_id
      || (['profile', 'contact', 'shortlist'].includes(log.resource_type) ? log.resource_id : null);
    if (!targetId && !log.target_label) {
      return `${log.resource_type}: ${log.resource_id}`;
    }

    const targetName = log.target_label || log.resource_repr || 'Profile';
    if (['profile', 'contact', 'shortlist', 'verification', 'renewal'].includes(log.resource_type)) {
      return `${targetName} (ID ${targetId || log.resource_id})`;
    }
    return `${targetName} (Profile ID ${targetId}; ${log.resource_type} ID ${log.resource_id})`;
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
        <h1 className="text-2xl font-serif font-bold text-primary mb-6">Audit Logs</h1>
        
        {/* Filters */}
        <div className="bg-white rounded-xl border border-border p-4 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-text/50 mb-1">Log View</label>
              <select
                value={filters.scope}
                onChange={(e) => handleFilterChange('scope', e.target.value)}
                className="w-full p-2 border border-border rounded-lg text-sm"
              >
                <option value="milestones">Profile activity</option>
                <option value="all">All system logs</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-text/50 mb-1">Activity</label>
              <select
                value={filters.event_type}
                onChange={(e) => handleFilterChange('event_type', e.target.value)}
                disabled={filters.scope === 'all'}
                className="w-full p-2 border border-border rounded-lg text-sm disabled:bg-gray-100"
              >
                <option value="">All profile activity</option>
                {Object.entries(eventLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-text/50 mb-1">Action</label>
              <select
                value={filters.action}
                onChange={(e) => handleFilterChange('action', e.target.value)}
                className="w-full p-2 border border-border rounded-lg text-sm"
              >
                <option value="">All Actions</option>
                <option value="create">Create</option>
                <option value="update">Update</option>
                <option value="delete">Delete</option>
                <option value="view">View</option>
                <option value="export">Export</option>
                <option value="login">Login</option>
                <option value="logout">Logout</option>
                <option value="password_reset">Password Reset</option>
                <option value="permission_change">Permission Change</option>
                <option value="group_assignment">Group Assignment</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-text/50 mb-1">Resource Type</label>
              <input
                type="text"
                placeholder="e.g., user, photo"
                value={filters.resource_type}
                onChange={(e) => handleFilterChange('resource_type', e.target.value)}
                className="w-full p-2 border border-border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text/50 mb-1">Actor</label>
              <input
                type="text"
                placeholder="Username"
                value={filters.admin_user}
                onChange={(e) => handleFilterChange('admin_user', e.target.value)}
                className="w-full p-2 border border-border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text/50 mb-1">Participant</label>
              <input
                type="text"
                placeholder="User name/email"
                value={filters.participant}
                onChange={(e) => handleFilterChange('participant', e.target.value)}
                className="w-full p-2 border border-border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text/50 mb-1">Start Date</label>
              <input
                type="date"
                value={filters.start_date}
                onChange={(e) => handleFilterChange('start_date', e.target.value)}
                className="w-full p-2 border border-border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text/50 mb-1">End Date</label>
              <input
                type="date"
                value={filters.end_date}
                onChange={(e) => handleFilterChange('end_date', e.target.value)}
                className="w-full p-2 border border-border rounded-lg text-sm"
              />
            </div>
          </div>
        </div>

        {/* Logs Table */}
        {loadingLogs ? (
          <div className="min-h-screen bg-cream flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead>
                  <tr className="bg-primary text-white">
                    <th className="text-left p-3">Timestamp</th>
                    <th className="text-left p-3">Actor / Visitor</th>
                    <th className="text-left p-3">Action</th>
                    <th className="text-left p-3">Target / Resource</th>
                    <th className="text-left p-3">Details</th>
                    <th className="text-left p-3">IP Address</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-text/50">No audit logs found</td>
                    </tr>
                  ) : (
                    logs.map(log => (
                      <tr key={log.id} className="border-b border-border/50 hover:bg-cream transition-colors">
                        <td className="p-3 text-sm">
                          {new Date(log.timestamp).toLocaleString('en-IN', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="p-3 text-sm font-medium text-text/70">
                          {(log.metadata?.event_type === 'profile_view'
                            || log.metadata?.event_type === 'contact_view')
                            && log.actor_label === 'Participant'
                            ? `Visitor: ${log.actor_display_name || log.admin_user_name || 'Unknown'}`
                            : `${log.actor_label || 'System'} · ${log.actor_display_name || log.admin_user_name || 'System'}`}
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${formatAction(log.action)}`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="p-3 text-sm text-text/70">{getTargetResourceLabel(log)}</td>
                        <td className="p-3 text-sm text-text/50 max-w-xs truncate">
                          {getEventLabel(log) || log.resource_repr || JSON.stringify(log.changes)}
                        </td>
                        <td className="p-3 text-sm text-text/50 font-mono">
                          {log.ip_address || 'N/A'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="p-4 border-t border-border flex items-center justify-between">
                <p className="text-sm text-text/50">
                  Page {page} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setLoadingLogs(true);
                      setPage(p => Math.max(1, p - 1));
                    }}
                    disabled={page === 1}
                    className="px-3 py-1 border border-border rounded-lg text-sm hover:bg-cream disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => {
                      setLoadingLogs(true);
                      setPage(p => Math.min(totalPages, p + 1));
                    }}
                    disabled={page === totalPages}
                    className="px-3 py-1 border border-border rounded-lg text-sm hover:bg-cream disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
  );
}