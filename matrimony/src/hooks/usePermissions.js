import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { API_URL } from '../utils/api';

/**
 * Custom hook for managing admin permissions
 * Fetches permissions from the admin auth/me endpoint
 */
export function usePermissions() {
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPermissions = useCallback(async () => {
    const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
    if (!token) {
      setPermissions([]);
      setLoading(false);
      return;
    }

    try {
      const res = await axios.get(`${API_URL}/admin/auth/me/`, {
        headers: { Authorization: `Token ${token}` }
      });
      setPermissions(res.data.user?.permissions || []);
    } catch (err) {
      console.error('Failed to fetch permissions:', err);
      setPermissions([]);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);

  const hasPermission = useCallback((permission) => {
    // Super admins have wildcard permissions
    if (permissions.includes('*') || permissions.some(p => p.endsWith('.*'))) {
      return true;
    }
    return permissions.includes(permission);
  }, [permissions]);

  const hasAnyPermission = useCallback((permissionList) => {
    if (!Array.isArray(permissionList)) return false;
    // Super admins have wildcard permissions
    if (permissions.includes('*') || permissions.some(p => p.endsWith('.*'))) {
      return true;
    }
    return permissionList.some(p => permissions.includes(p));
  }, [permissions]);

  const hasAllPermissions = useCallback((permissionList) => {
    if (!Array.isArray(permissionList)) return false;
    // Super admins have wildcard permissions
    if (permissions.includes('*') || permissions.some(p => p.endsWith('.*'))) {
      return true;
    }
    return permissionList.every(p => permissions.includes(p));
  }, [permissions]);

  return {
    permissions,
    loading,
    error,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    refetch: fetchPermissions,
  };
}

/**
 * Hook for checking if user is an admin
 */
export function useAdminAuth() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAdmin = useCallback(async () => {
    const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
    if (!token) {
      setIsAdmin(false);
      setLoading(false);
      return;
    }

    try {
      const res = await axios.get(`${API_URL}/admin/auth/me/`, {
        headers: { Authorization: `Token ${token}` }
      });
      setIsAdmin(true);
      setAdminUser(res.data.user);
    } catch (err) {
      setIsAdmin(false);
      setAdminUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAdmin();
  }, [checkAdmin]);

  const logout = useCallback(async () => {
    const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
    if (token) {
      try {
        await axios.post(`${API_URL}/admin/auth/logout/`, {}, {
          headers: { Authorization: `Token ${token}` }
        });
      } catch (err) {
        console.error('Logout error:', err);
      }
    }
    localStorage.removeItem('admin_token');
    localStorage.removeItem('token');
    localStorage.removeItem('user_id');
    setIsAdmin(false);
    setAdminUser(null);
  }, []);

  return { isAdmin, adminUser, loading, logout, refetch: checkAdmin };
}