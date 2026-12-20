import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../utils/api';

// 1. ADD { children } to the props
export default function ProtectedRoute({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await axios.get(`${API_URL}/me/`, {
          headers: { Authorization: `Token ${token}` }
        });
        setUser(res.data);
      } catch (err) {
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  if (loading) return (
    <div className="flex justify-center py-24">
      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"/>
    </div>
  );
  
  if (!user) return <Navigate to="/login" />;

  if (user.is_staff || user.is_admin_user) {
    // Block admins/staff from all member-facing pages.
    const memberPaths = ['/', '/dashboard', '/profile', '/verify-account', '/shortlist'];
    if (memberPaths.includes(location.pathname) || location.pathname.startsWith('/member/')) {
      return <Navigate to="/admin" replace />;
    }
    // Admin routes are handled by AdminRoute; let them through here.
    return children;
  }

  const hasCurrentVisibility = Boolean(
    user.is_verified
    && !user.renewal_pending
    && user.visibility_expires_at
    && new Date(user.visibility_expires_at) >= new Date()
  );

  // Trap unverified users on the verification page
  if (!user.is_verified && location.pathname !== '/verify-account') {
    return <Navigate to="/verify-account" />;
  }

  // Prevent verified users from going back to the verification page
  if (user.is_verified && location.pathname === '/verify-account') {
    return <Navigate to={hasCurrentVisibility ? '/dashboard' : '/renewal-pending'} replace />;
  }

  if (user.is_verified && !hasCurrentVisibility && location.pathname !== '/renewal-pending') {
    return <Navigate to="/renewal-pending" replace />;
  }

  if (user.is_verified && hasCurrentVisibility && location.pathname === '/renewal-pending') {
    return <Navigate to="/dashboard" replace />;
  }

  // 2. RETURN children INSTEAD OF <Outlet />
  return children;
}