import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import { PermissionGate } from './PermissionGate';

export default function Header() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const hasToken = !!localStorage.getItem('token');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user_id');
    window.location.href = '/login';
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-cream/95 backdrop-blur-sm transition-all duration-300">
      {/* Top Bar - Desktop Only - matches template-2-traditional-elegant.html */}
      <div className="hidden lg:block bg-primary py-2 px-4">
        <div className="container flex items-center justify-between text-sm">
          <div className="flex items-center gap-6">
            {/* <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/>
              </svg> 
              24/7 Support: +91-98765-43210
            </span> */}
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/>
                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/>
              </svg> 
              bsskandivali@gmail.com
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gold text-sm font-medium">51st Year of Service</span>
            {/* <span className="text-gold">|</span>
            <a href="#" className="hover:text-white transition-colors text-sm">English</a>
            <span className="text-gold">|</span>
            <a href="#" className="hover:text-white transition-colors text-sm">हिंदी</a>
            <span className="text-gold">|</span>
            <a href="#" className="hover:text-white transition-colors text-sm">ગુજરાતી</a> */}
          </div>
        </div>
      </div>

      {/* Main Navigation - matches template-2-traditional-elegant.html design */}
      <nav className="relative">
        <div className="container">
          <div className="flex items-center justify-between gap-2 h-18 lg:h-20">
            {/* Logo - gold gradient circle with B symbol */}
            <Link to={isAdminRoute ? "/admin" : "/dashboard"} className="flex min-w-0 items-center gap-2 sm:gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 shrink-0 gold-gradient rounded-2xl flex items-center justify-center shadow-lg">
                <svg className="w-7 h-7 lg:w-8 lg:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
                </svg>
              </div>
              <div className="min-w-0">
                <span className="block truncate font-serif text-sm min-[360px]:text-base sm:text-xl lg:text-2xl font-semibold text-primary">Brahman Seva Samaj</span>
                <p className="hidden sm:block text-gold text-xs tracking-widest uppercase font-medium">51st Year • Since 1974</p>
              </div>
            </Link>

            {/* Desktop Navigation - merged Matches and Browse with preference filtering */}
            <div className="hidden lg:flex items-center gap-10">
              {isAdminRoute ? (
                <>
                  <Link to="/admin/verifications" className="text-text hover:text-primary transition-colors font-medium text-sm relative group">
                    Verifications
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></span>
                  </Link>
                  <Link to="/admin/users" className="text-text hover:text-primary transition-colors font-medium text-sm relative group">
                    Manage Users
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></span>
                  </Link>
                  <Link to="/admin/renewals" className="text-text hover:text-primary transition-colors font-medium text-sm relative group">
                    Renewals
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></span>
                  </Link>
                  <PermissionGate permissions={['users.create']}>
                    <Link to="/admin/create-user" className="text-text hover:text-primary transition-colors font-medium text-sm relative group">
                      Create Profile
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></span>
                    </Link>
                  </PermissionGate>
                </>
              ) : (
                <>
                  {/* Unified Matches/Browse page - suggested matches at top, filter updates results */}
                  <Link to="/dashboard" className="text-text hover:text-primary transition-colors font-medium text-sm relative group">
                    Matches
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></span>
                  </Link>
                  <Link to="/profile" className="text-text hover:text-primary transition-colors font-medium text-sm relative group">
                    My Profile
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></span>
                  </Link>
                  <Link to="/shortlist" className="text-text hover:text-primary transition-colors font-medium text-sm relative group">
                    Shortlist
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></span>
                  </Link>
                </>
              )}
            </div>

            {/* Actions - right side */}
            <div className="flex shrink-0 items-center gap-1 sm:gap-3">
              <ThemeToggle />
              {hasToken && (
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-lg text-sm font-bold border border-red-200 text-red-600 dark:border-red-900/50 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  Logout
                </button>
              )}
              
              {/* Mobile Menu Button */}
              <button
                onClick={toggleMobileMenu}
                className="lg:hidden p-2.5 text-text-muted hover:text-primary transition-colors rounded-lg hover:bg-primary-light"
              >
                {mobileMenuOpen ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                ) : (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"/>
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden px-4 py-4 bg-cream border-t border-border animate-fade-in">
            <div className="flex flex-col gap-2">
              {isAdminRoute ? (
                <>
                  <Link to="/admin/verifications" className="px-4 py-3 text-text hover:bg-primary-light rounded-lg transition-colors" onClick={() => setMobileMenuOpen(false)}>Verifications</Link>
                  <Link to="/admin/users" className="px-4 py-3 text-text hover:bg-primary-light rounded-lg transition-colors" onClick={() => setMobileMenuOpen(false)}>Manage Users</Link>
                  <Link to="/admin/renewals" className="px-4 py-3 text-text hover:bg-primary-light rounded-lg transition-colors" onClick={() => setMobileMenuOpen(false)}>Renewals</Link>
                  <PermissionGate permissions={['users.create']}>
                    <Link to="/admin/create-user" className="px-4 py-3 text-text hover:bg-primary-light rounded-lg transition-colors" onClick={() => setMobileMenuOpen(false)}>Create Profile</Link>
                  </PermissionGate>
                </>
              ) : (
                <>
                  <Link to="/dashboard" className="px-4 py-3 text-text hover:bg-primary-light rounded-lg transition-colors" onClick={() => setMobileMenuOpen(false)}>Matches</Link>
                  <Link to="/profile" className="px-4 py-3 text-text hover:bg-primary-light rounded-lg transition-colors" onClick={() => setMobileMenuOpen(false)}>My Profile</Link>
                  <Link to="/shortlist" className="px-4 py-3 text-text hover:bg-primary-light rounded-lg transition-colors" onClick={() => setMobileMenuOpen(false)}>Shortlist</Link>
                </>
              )}
              <div className="pt-2 border-t border-border flex gap-2">
                {hasToken && (
                  <button onClick={handleLogout} className="flex-1 text-center py-2 text-text font-medium">Logout</button>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}