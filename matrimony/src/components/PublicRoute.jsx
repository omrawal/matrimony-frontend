import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../utils/api';

export default function PublicRoute({ children }) {
  const [redirect, setRedirect] = useState(null);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const adminToken = localStorage.getItem('admin_token');
    // Admin already has an admin_token: allow the login page so they can
    // log in as a regular user.
    if (adminToken || !token) {
      setSettled(true);
      return;
    }

    // Resolve the role behind the stored token so admins land on the admin
    // panel (a stale regular-user token must not block admin login).
    axios.get(`${API_URL}/me/`, { headers: { Authorization: `Token ${token}` } })
      .then((res) => {
        const u = res.data;
        if (u.is_admin_user || u.is_staff) setRedirect('/admin');
        else if (!u.is_verified) setRedirect('/verify-account');
        else if (
          u.renewal_pending
          || !u.visibility_expires_at
          || new Date(u.visibility_expires_at) < new Date()
        ) setRedirect('/renewal-pending');
        else setRedirect('/dashboard');
      })
      .catch(() => {
        localStorage.removeItem('token');
      })
      .finally(() => setSettled(true));
  }, []);

  if (!settled) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (redirect) return <Navigate to={redirect} replace />;
  return children;
}