import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../utils/api';

export default function ChangePassword() {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }
    axios.get(`${API_URL}/me/`, { headers: { Authorization: `Token ${token}` } })
      .then((res) => {
        setUser(res.data);
        if (!res.data.must_change_password) {
          // No forced change pending — send them where they belong.
          const membershipExpired = res.data.renewal_pending
            || !res.data.visibility_expires_at
            || new Date(res.data.visibility_expires_at) < new Date();
          navigate(
            res.data.is_admin_user || res.data.is_staff
              ? '/admin'
              : !res.data.is_verified
                ? '/verify-account'
                : membershipExpired
                  ? '/renewal-pending'
                  : '/dashboard',
            { replace: true },
          );
        }
      })
      .catch(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('admin_token');
        navigate('/login', { replace: true });
      })
      .finally(() => setChecking(false));
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/change-password/`, {
        old_password: oldPassword,
        new_password: newPassword,
      }, { headers: { Authorization: `Token ${token}` } });

      const isAdmin = user?.is_admin_user || user?.is_staff;
      const membershipExpired = user?.renewal_pending
        || !user?.visibility_expires_at
        || new Date(user.visibility_expires_at) < new Date();
      navigate(
        isAdmin
          ? '/admin'
          : !user?.is_verified
            ? '/verify-account'
            : membershipExpired
              ? '/renewal-pending'
              : '/dashboard',
        { replace: true },
      );
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to change password.');
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 bg-gradient-to-r from-primary to-primary-dark text-center text-white space-y-1">
          <h1 className="text-2xl font-serif font-bold">Update Your Password</h1>
          <p className="text-xs text-primary-50/80">For your security, you must set a new password</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">{error}</div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text/60">Current (Temporary) Password</label>
            <input
              type="password"
              className="w-full p-3 rounded-lg border border-border bg-white text-sm focus:outline-primary focus:ring-2 focus:ring-primary"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              placeholder="Enter the temporary password you received"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text/60">New Password</label>
            <input
              type="password"
              className="w-full p-3 rounded-lg border border-border bg-white text-sm focus:outline-primary focus:ring-2 focus:ring-primary"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              required
              minLength={8}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text/60">Confirm New Password</label>
            <input
              type="password"
              className="w-full p-3 rounded-lg border border-border bg-white text-sm focus:outline-primary focus:ring-2 focus:ring-primary"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              required
              minLength={8}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-primary hover:bg-primary-dark text-white font-medium text-sm rounded-lg transition-colors shadow-sm mt-2 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : 'Set New Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
