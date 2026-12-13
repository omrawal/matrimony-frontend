import React, { useState } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AdminSidebar } from './AdminSidebar';
import { useAdminAuth } from '../../hooks/usePermissions';

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { isAdmin, adminUser, loading, logout } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return <Outlet />; // Will redirect via AdminRoute
  }

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-cream flex">
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col lg:ml-0 min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-border shadow-sm">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-text/50 hover:text-text rounded-lg hover:bg-cream transition-colors"
              aria-label="Open sidebar"
            >
              ☰
            </button>

            <div className="flex-1 lg:flex-none">
              <h1 className="text-lg font-serif font-bold text-primary hidden sm:block">
                {getPageTitle(location.pathname)}
              </h1>
            </div>

            <div className="flex items-center gap-4">
              {/* Notifications */}
              <button className="relative p-2 text-text/50 hover:text-text rounded-lg hover:bg-cream transition-colors">
                🔔
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">3</span>
              </button>

              {/* User Menu */}
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-cream transition-colors"
                  aria-expanded={userMenuOpen}
                  aria-haspopup="true"
                >
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-semibold text-sm">
                    {adminUser?.first_name?.[0] || adminUser?.username?.[0] || 'A'}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-medium text-text">{adminUser?.first_name} {adminUser?.last_name}</p>
                    <p className="text-xs text-text/50">{adminUser?.employee_id}</p>
                  </div>
                </button>

                {userMenuOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setUserMenuOpen(false)} 
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 mt-2 w-56 bg-white border border-border rounded-xl shadow-lg py-2 z-50 animate-fadeIn">
                      <div className="px-4 py-2 border-b border-border">
                        <p className="text-sm font-medium text-text">{adminUser?.first_name} {adminUser?.last_name}</p>
                        <p className="text-xs text-text/50">{adminUser?.email}</p>
                        <p className="text-xs text-text/50">{adminUser?.employee_id}</p>
                      </div>
                      <NavLink
                        to="/admin/admin/settings"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-text/70 hover:bg-cream hover:text-text transition-colors"
                      >
                        ⚙️ Settings
                      </NavLink>
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        🚪 Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function getPageTitle(pathname) {
  const titles = {
    '/admin': 'Dashboard',
    '/admin/users': 'User Management',
    '/admin/verifications': 'Pending Verifications',
    '/admin/renewals': 'Renewals',
    '/admin/photos': 'Photo Moderation',
    '/admin/reports': 'Reports',
    '/admin/analytics': 'Analytics',
    '/admin/admin/users': 'Admin Users',
    '/admin/admin/staff': 'Manage Staff',
    '/admin/admin/groups': 'Groups & Permissions',
    '/admin/admin/settings': 'Settings',
    '/admin/admin/audit-logs': 'Audit Logs',
  };
  
  // Find the most specific match
  const matched = Object.entries(titles)
    .filter(([path]) => pathname.startsWith(path))
    .sort((a, b) => b[0].length - a[0].length)[0];
  
  return matched ? matched[1] : 'Admin Panel';
}