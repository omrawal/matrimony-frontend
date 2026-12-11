import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '../hooks/usePermissions';
import { API_URL } from '../utils/api';

export default function AdminAnalytics() {
  const { isAdmin, loading } = useAdminAuth();
  const [analytics, setAnalytics] = useState({});
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);

  useEffect(() => {
    if (isAdmin) {
      fetchAnalytics();
    }
  }, [isAdmin]);

  const fetchAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/analytics/`, {
        headers: { Authorization: `Token ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoadingAnalytics(false);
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

  const stats = [
    { label: 'Total Users', value: analytics.total_users || 0, icon: '👥' },
    { label: 'Active Users', value: analytics.active_users || 0, icon: '✅' },
    { label: 'New This Week', value: analytics.new_this_week || 0, icon: '📈' },
    { label: 'Total Matches', value: analytics.total_matches || 0, icon: '💑' },
    { label: 'Interests Sent', value: analytics.interests_sent || 0, icon: '💌' },
    { label: 'Photos Pending', value: analytics.photos_pending || 0, icon: '🖼️' },
    { label: 'Reports Pending', value: analytics.reports_pending || 0, icon: '🚨' },
    { label: 'Renewals Due', value: analytics.renewals_due || 0, icon: '🔄' },
  ];

  return (
    <div className="w-full min-w-0">
        <h1 className="text-2xl font-serif font-bold text-primary mb-6">Analytics Dashboard</h1>
        
        {loadingAnalytics ? (
          <div className="min-h-screen bg-cream flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 mb-8">
              {stats.map((stat, index) => (
                <div key={index} className="bg-white rounded-xl border border-border p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{stat.icon}</span>
                    <div>
                      <p className="text-sm text-text/50">{stat.label}</p>
                      <p className="text-2xl font-bold text-primary">{stat.value}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-border p-6">
                <h2 className="text-lg font-serif font-bold text-primary mb-4">User Growth</h2>
                <div className="space-y-3">
                  {analytics.user_growth?.map((item, i) => (
                    <div key={i} className="flex justify-between py-2 border-b border-border/50 last:border-0">
                      <span className="text-text/70">{item.month}</span>
                      <span className="font-bold text-primary">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-border p-6">
                <h2 className="text-lg font-serif font-bold text-primary mb-4">Community Distribution</h2>
                <div className="space-y-3">
                  {analytics.community_distribution?.map((item, i) => (
                    <div key={i} className="flex justify-between py-2 border-b border-border/50 last:border-0">
                      <span className="text-text/70">{item.community}</span>
                      <span className="font-bold text-primary">{item.count} ({item.percentage}%)</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
  );
}