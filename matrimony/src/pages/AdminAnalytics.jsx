import { useEffect, useState } from 'react';
import { useAdminAuth } from '../hooks/usePermissions';
import { API_URL } from '../utils/api';

const numberFormatter = new Intl.NumberFormat();

async function requestAnalytics(signal) {
  const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
  const response = await fetch(`${API_URL}/admin/analytics/`, {
    headers: { Authorization: `Token ${token}` },
    signal,
  });
  if (!response.ok) {
    throw new Error(`Analytics request failed (${response.status}).`);
  }
  return response.json();
}

export default function AdminAnalytics() {
  const { isAdmin, loading } = useAdminAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAdmin) return undefined;
    const controller = new AbortController();
    const loadAnalytics = async () => {
      try {
        setAnalytics(await requestAnalytics(controller.signal));
        setError('');
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Could not load analytics.');
        }
      } finally {
        if (!controller.signal.aborted) setLoadingAnalytics(false);
      }
    };
    loadAnalytics();
    return () => controller.abort();
  }, [isAdmin]);

  const refreshAnalytics = async () => {
    setLoadingAnalytics(true);
    setError('');
    try {
      setAnalytics(await requestAnalytics());
    } catch (requestError) {
      setError(requestError.message || 'Could not load analytics.');
    } finally {
      setLoadingAnalytics(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-48 items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) return <div>Access denied</div>;

  const stats = [
    { label: 'Registered Profiles', value: analytics?.total_profiles, icon: '👥' },
    { label: 'Verified Profiles', value: analytics?.verified_profiles, icon: '✅' },
    { label: 'Visible Profiles', value: analytics?.visible_profiles, icon: '🔎' },
    { label: 'Registered This Week', value: analytics?.new_this_week, icon: '📈' },
    { label: 'Pending Verifications', value: analytics?.pending_verifications, icon: '📋' },
    { label: 'Photos Awaiting Approval', value: analytics?.pending_photos, icon: '🖼️' },
    { label: 'Renewals Due Within 7 Days', value: analytics?.renewals_due, icon: '🔄' },
    { label: 'Active Shortlists', value: analytics?.active_shortlists, icon: '💌' },
    { label: 'Unique Profile Visitors', value: analytics?.unique_profile_visitors, icon: '👁️' },
  ];
  const growth = analytics?.user_growth || [];
  const maxGrowth = Math.max(1, ...growth.map((item) => item.count));
  const communities = analytics?.community_distribution || [];
  const maxCommunityCount = Math.max(1, ...communities.map((item) => item.count));

  return (
    <div className="w-full min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-serif font-bold text-primary">Analytics</h1>
          <p className="mt-1 text-sm text-text/60">Current profile, moderation, and engagement data.</p>
        </div>
        <button
          type="button"
          onClick={refreshAnalytics}
          disabled={loadingAnalytics}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text hover:bg-cream-dark disabled:opacity-50"
        >
          {loadingAnalytics ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800">
          <p>{error}</p>
          <button
            type="button"
            onClick={refreshAnalytics}
            className="mt-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {loadingAnalytics && !analytics ? (
        <div className="flex min-h-48 items-center justify-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : analytics && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-xl border border-border bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-text/60">{stat.label}</p>
                    <p className="mt-1 text-3xl font-bold text-text">
                      {numberFormatter.format(stat.value ?? 0)}
                    </p>
                  </div>
                  <span className="text-3xl" aria-hidden="true">{stat.icon}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <section className="rounded-xl border border-border bg-white p-6">
              <h2 className="mb-5 text-lg font-serif font-bold text-primary">Profile Registrations · 12 Months</h2>
              {growth.length ? (
                <div className="flex h-56 items-end gap-2 sm:gap-3" role="img" aria-label="Monthly profile registrations">
                  {growth.map((item) => (
                    <div key={item.month} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                      <span className="text-xs text-text/60">{numberFormatter.format(item.count)}</span>
                      <div
                        className="w-full max-w-10 rounded-t bg-gold transition-all"
                        style={{ height: `${item.count ? Math.max(6, (item.count / maxGrowth) * 100) : 2}%` }}
                        title={`${item.month}: ${item.count}`}
                      />
                      <span className="w-full truncate text-center text-[10px] text-text/60">
                        {item.month.split(' ')[0]}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-12 text-center text-sm text-text/60">No registration history available.</p>
              )}
            </section>

            <section className="rounded-xl border border-border bg-white p-6">
              <h2 className="mb-5 text-lg font-serif font-bold text-primary">Visible Profiles by Community</h2>
              {communities.length ? (
                <div className="max-h-56 space-y-4 overflow-y-auto pr-1">
                  {communities.map((item) => (
                    <div key={item.community}>
                      <div className="mb-1 flex justify-between gap-3 text-sm">
                        <span className="truncate text-text">{item.community}</span>
                        <span className="shrink-0 text-text/60">
                          {numberFormatter.format(item.count)} · {item.percentage}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-cream-dark">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${(item.count / maxCommunityCount) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-12 text-center text-sm text-text/60">No visible profiles have a community listed.</p>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
