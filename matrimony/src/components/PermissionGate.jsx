import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { usePermissions, useAdminAuth } from '../hooks/usePermissions';

/**
 * PermissionGate - Conditional rendering based on admin permissions
 * 
 * Usage:
 * <PermissionGate permissions={['users.edit', 'users.verify']}>
 *   <EditUserButton />
 * </PermissionGate>
 * 
 * <PermissionGate permissions={['admin_groups.create']} fallback={<div>Access Denied</div>}>
 *   <CreateGroupButton />
 * </PermissionGate>
 * 
 * <PermissionGate permissions={['users.view']} requireAll={true}>
 *   <UserList />
 * </PermissionGate>
 */
export function PermissionGate({ 
  permissions, 
  children, 
  fallback = null, 
  requireAll = false 
}) {
  const { hasPermission, hasAnyPermission, hasAllPermissions, loading } = usePermissions();

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const hasAccess = requireAll 
    ? hasAllPermissions(permissions)
    : hasAnyPermission(permissions);

  if (!hasAccess) {
    return fallback;
  }

  return children;
}

/**
 * AdminRoute - Wrapper for admin routes that require specific permissions
 * Redirects to admin dashboard if user doesn't have permission
 */
export function AdminRoute({ 
  permissions, 
  children, 
  requireAll = false,
  redirectTo = '/admin' 
}) {
  const { hasPermission, hasAnyPermission, hasAllPermissions, loading } = usePermissions();
  const { isAdmin, adminUser, loading: authLoading } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      navigate('/admin/login', { state: { from: location }, replace: true });
    }
  }, [isAdmin, authLoading, navigate, location]);

  if (authLoading || loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return null; // Will redirect via useEffect
  }

  const hasAccess = requireAll 
    ? hasAllPermissions(permissions)
    : hasAnyPermission(permissions);

  if (!hasAccess) {
    return (
      <div className="max-w-md mx-auto mt-12 p-6 bg-white border border-border rounded-2xl text-center">
        <div className="text-6xl mb-4">🔒</div>
        <h2 className="text-xl font-serif font-bold text-primary mb-2">Access Denied</h2>
        <p className="text-text/60 mb-4">
          You don't have permission to access this page.
        </p>
        <button 
          onClick={() => navigate(redirectTo)}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  return children;
}