import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { API_URL } from '../utils/api';

function getDaysRemaining(expiryValue) {
  if (!expiryValue) return null;
  const expiry = new Date(expiryValue);
  if (Number.isNaN(expiry.getTime())) return null;
  const expiryDay = new Date(expiry.getFullYear(), expiry.getMonth(), expiry.getDate());
  const today = new Date();
  const todayDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((expiryDay - todayDay) / 86400000);
}

export default function MemberRenewalBanner() {
  const [renewal, setRenewal] = useState(null);
  const [redirectToRenewal, setRedirectToRenewal] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    axios.get(`${API_URL}/me/`, {
      headers: { Authorization: `Token ${token}` },
    }).then(({ data }) => {
      if (data.is_admin_user || data.is_staff || data.is_superuser || !data.is_verified) return;
      const daysRemaining = getDaysRemaining(data.visibility_expires_at);
      if (data.renewal_pending || daysRemaining === null || daysRemaining <= 0) {
        setRedirectToRenewal(true);
        return;
      }
      if (daysRemaining !== null && daysRemaining >= 0 && daysRemaining <= 30) {
        setRenewal({ daysRemaining, expiry: data.visibility_expires_at });
      }
    }).catch((error) => {
      console.error('Unable to check profile renewal status:', error);
    });
  }, []);

  if (redirectToRenewal && location.pathname !== '/renewal-pending') {
    return <Navigate to="/renewal-pending" replace />;
  }

  if (!renewal) return null;

  return (
    <aside
      role="status"
      className="border-b border-amber-300 bg-amber-50 px-4 py-3 text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-100"
    >
      <div className="container flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-medium">
          {renewal.daysRemaining === 0
            ? 'Profile renewal is due today.'
            : `Profile renewal is due in ${renewal.daysRemaining} day${renewal.daysRemaining === 1 ? '' : 's'}.`}
          Contact admin to renew and keep your profile visible.
          <span className="ml-1 font-normal">
            (Expires {new Date(renewal.expiry).toLocaleDateString()})
          </span>
        </p>
        <Link
          to="/profile"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg border border-amber-700 px-3 text-sm font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-400 dark:text-amber-100 dark:hover:bg-amber-900/50"
        >
          Review profile
        </Link>
      </div>
    </aside>
  );
}
