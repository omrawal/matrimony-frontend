import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../../utils/api';
import { PermissionGate } from '../../components/PermissionGate';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    pendingVerifications: 0,
    pendingRenewals: 0,
    pendingPhotos: 0,
    pendingReports: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      if (!token) return;

      try {
        const [usersRes, verificationsRes, renewalsRes, photosRes, reportsRes, activityRes] = await Promise.all([
          axios.get(`${API_URL}/admin/manage-users/`, { headers: { Authorization: `Token ${token}` } }),
          axios.get(`${API_URL}/admin/pending-verifications/`, { headers: { Authorization: `Token ${token}` } }),
          axios.get(`${API_URL}/admin/renewal-pending/`, { headers: { Authorization: `Token ${token}` } }),
          axios.get(`${API_URL}/admin/photos/pending/`, { headers: { Authorization: `Token ${token}` } }),
          axios.get(`${API_URL}/admin/reports/`, { headers: { Authorization: `Token ${token}` } }),
          axios.get(`${API_URL}/admin/audit-logs/`, { headers: { Authorization: `Token ${token}` }, params: { limit: 10 } }),
        ]);

        setStats({
          totalUsers: usersRes.data.length,
          pendingVerifications: verificationsRes.data.length,
          pendingRenewals: renewalsRes.data.length,
          pendingPhotos: photosRes.data.length,
          pendingReports: reportsRes.data.length,
        });
        setRecentActivity(activityRes.data || []);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statCards = [
    {
      title: 'Total Verified Users',
      value: stats.totalUsers,
      icon: '👥',
      color: 'bg-primary/10 text-primary',
      link: '/admin/users',
      permission: 'users.view',
    },
    {
      title: 'Pending Verifications',
      value: stats.pendingVerifications,
      icon: '📋',
      color: 'bg-amber-500/10 text-amber-500',
      link: '/admin/verifications',
      permission: 'verifications.view',
    },
    {
      title: 'Pending Renewals',
      value: stats.pendingRenewals,
      icon: '🔄',
      color: 'bg-blue-500/10 text-blue-500',
      link: '/admin/renewals',
      permission: 'renewals.view',
    },
    {
      title: 'Photos to Moderate',
      value: stats.pendingPhotos,
      icon: '🖼️',
      color: 'bg-purple-500/10 text-purple-500',
      link: '/admin/photos',
      permission: 'photos.view',
    },
    {
      title: 'Open Reports',
      value: stats.pendingReports,
      icon: '🚨',
      color: 'bg-red-500/10 text-red-500',
      link: '/admin/reports',
      permission: 'reports.view',
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-primary">Dashboard</h1>
          <p className="text-text/60 mt-1">Welcome to the Brahman Seva Samaj Admin Panel</p>
        </div>
        <div className="flex gap-3">
          <PermissionGate permissions={['admin_users.create']} fallback={null}>
            <Link to="/admin/admin/users" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors text-sm font-medium">
              + Add Admin User
            </Link>
          </PermissionGate>
          <PermissionGate permissions={['admin_groups.create']} fallback={null}>
            <Link to="/admin/admin/groups" className="px-4 py-2 border border-border text-text hover:bg-cream rounded-lg transition-colors text-sm font-medium">
              + Create Group
            </Link>
          </PermissionGate>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((stat) => (
          <PermissionGate key={stat.title} permissions={[stat.permission]} fallback={null}>
            <Link to={stat.link} className="block">
              <div className="bg-white border border-border rounded-2xl p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-text/60 mb-1">{stat.title}</p>
                    <p className="text-3xl font-bold text-text">{stat.value}</p>
                  </div>
                  <div className={`${stat.color} p-3 rounded-xl`}>
                    <span className="text-2xl">{stat.icon}</span>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                  <span className="text-xs text-text/50">View details</span>
                  <span className="text-xs text-primary font-medium">→</span>
                </div>
              </div>
            </Link>
          </PermissionGate>
        ))}
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-1 space-y-4">
          <h2 className="text-lg font-serif font-bold text-primary">Quick Actions</h2>
          <div className="bg-white border border-border rounded-2xl p-4 space-y-3">
            <PermissionGate permissions={['users.verify']} fallback={null}>
              <Link to="/admin/verifications" className="block p-3 bg-cream rounded-lg hover:bg-cream/80 transition-colors">
                <p className="font-medium text-text">Verify New Users</p>
                <p className="text-sm text-text/50">{stats.pendingVerifications} pending</p>
              </Link>
            </PermissionGate>
            <PermissionGate permissions={['renewals.approve']} fallback={null}>
              <Link to="/admin/renewals" className="block p-3 bg-cream rounded-lg hover:bg-cream/80 transition-colors">
                <p className="font-medium text-text">Process Renewals</p>
                <p className="text-sm text-text/50">{stats.pendingRenewals} pending</p>
              </Link>
            </PermissionGate>
            <PermissionGate permissions={['photos.approve']} fallback={null}>
              <Link to="/admin/photos" className="block p-3 bg-cream rounded-lg hover:bg-cream/80 transition-colors">
                <p className="font-medium text-text">Moderate Photos</p>
                <p className="text-sm text-text/50">{stats.pendingPhotos} pending</p>
              </Link>
            </PermissionGate>
            <PermissionGate permissions={['reports.resolve']} fallback={null}>
              <Link to="/admin/reports" className="block p-3 bg-cream rounded-lg hover:bg-cream/80 transition-colors">
                <p className="font-medium text-text">Resolve Reports</p>
                <p className="text-sm text-text/50">{stats.pendingReports} open</p>
              </Link>
            </PermissionGate>
            <PermissionGate permissions={['admin_users.create']} fallback={null}>
              <Link to="/admin/admin/users" className="block p-3 bg-cream rounded-lg hover:bg-cream/80 transition-colors">
                <p className="font-medium text-text">Add Admin User</p>
                <p className="text-sm text-text/50">Create new staff account</p>
              </Link>
            </PermissionGate>
            <PermissionGate permissions={['admin_groups.create']} fallback={null}>
              <Link to="/admin/admin/groups" className="block p-3 bg-cream rounded-lg hover:bg-cream/80 transition-colors">
                <p className="font-medium text-text">Manage Permissions</p>
                <p className="text-sm text-text/50">Groups & roles</p>
              </Link>
            </PermissionGate>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <h2 className="text-lg font-serif font-bold text-primary mb-4">Recent Admin Activity</h2>
          <div className="bg-white border border-border rounded-2xl overflow-hidden">
            {recentActivity.length === 0 ? (
              <div className="p-8 text-center text-text/50">
                <p>No recent activity</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {recentActivity.slice(0, 10).map((log, index) => (
                  <div key={index} className="p-4 hover:bg-cream transition-colors">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-primary text-sm">{getActionIcon(log.action)}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-text">
                          <span className="font-semibold">{log.admin_user_name || 'Unknown'}</span>
                          {' '}{getActionText(log.action)}{' '}
                          <span className="text-primary">{log.resource_type}</span>
                        </p>
                        <p className="text-xs text-text/50 mt-0.5">
                          {log.resource_repr || `ID: ${log.resource_id}`}
                        </p>
                      </div>
                      <span className="text-xs text-text/40 whitespace-nowrap">
                        {formatTime(log.timestamp)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="p-4 border-t border-border">
              <PermissionGate permissions={['audit_logs.view']} fallback={null}>
                <Link to="/admin/admin/audit-logs" className="text-sm text-primary font-medium hover:underline">
                  View all activity →
                </Link>
              </PermissionGate>
            </div>
          </div>
        </div>
      </div>

      {/* BSS Info */}
      <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
              <span className="text-white font-serif text-2xl">B</span>
            </div>
            <div>
              <h3 className="font-serif font-bold text-primary text-lg">Brahman Seva Samaj</h3>
              <p className="text-primary/80 text-sm">51st Year of Matchmaking Service</p>
            </div>
          </div>
          <div className="text-right sm:text-left">
            <p className="text-primary/80 text-sm">Serving the Brahmin & Vaishnav Community</p>
            <p className="text-primary/60 text-xs">Since 1973 • Trusted by Generations</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function getActionIcon(action) {
  const icons = {
    create: '+',
    update: '✏️',
    delete: '🗑️',
    view: '👁️',
    export: '📥',
    login: '🔐',
    logout: '🚪',
    password_reset: '🔑',
    permission_change: '🔐',
    group_assignment: '👥',
  };
  return icons[action] || '•';
}

function getActionText(action) {
  const texts = {
    create: 'created',
    update: 'updated',
    delete: 'deleted',
    view: 'viewed',
    export: 'exported',
    login: 'logged in',
    logout: 'logged out',
    password_reset: 'reset password for',
    permission_change: 'changed permissions for',
    group_assignment: 'assigned group to',
  };
  return texts[action] || action;
}

function formatTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;
  
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return date.toLocaleDateString();
}