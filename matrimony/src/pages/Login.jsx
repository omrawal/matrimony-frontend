import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { API_URL } from '../utils/api';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const loginRes = await axios.post(`${API_URL}/login/`, { username, password });
      const token = loginRes.data.token;
      localStorage.setItem('token', token);
      localStorage.setItem('user_id', loginRes.data.user_id);

      const userRes = await axios.get(`${API_URL}/me/`, {
        headers: { Authorization: `Token ${token}` }
      });

      // If user must change password (first login after admin reset), force them to change-password page
      if (userRes.data.must_change_password) {
        navigate('/change-password');
        return;
      }

      // Admin users always go to the admin panel; verification status is
      // irrelevant for them. The admin_token fetch is best-effort (the token
      // itself already authorizes the admin panel via /admin/auth/me/).
      if (userRes.data.is_admin_user) {
        try {
          const adminRes = await axios.post(`${API_URL}/admin/auth/login/`, {
            email: userRes.data.email || username,
            password,
          });
          localStorage.setItem('admin_token', adminRes.data.token);
        } catch (adminErr) {
          console.warn('Admin token exchange failed; falling back to main token.', adminErr);
        }
        navigate('/admin');
        return;
      }

      // Redirect based on verification status
      if (userRes.data.is_verified) {
        const membershipExpired = userRes.data.renewal_pending
          || !userRes.data.visibility_expires_at
          || new Date(userRes.data.visibility_expires_at) < new Date();
        navigate(membershipExpired ? '/renewal-pending' : '/dashboard');
      } else {
        navigate('/verify-account');
      }
    } catch (error) {
      console.error(error);
      alert('Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 bg-gradient-to-r from-primary to-primary-dark text-center text-white space-y-1">
          <h1 className="text-2xl font-serif font-bold">Brahman Seva Samaj</h1>
          <p className="text-xs text-primary-50/80">51st Year of Sacred Matchmaking</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-text/60">Account Identifier</label>
            <input
              className="w-full p-3 rounded-lg border border-border bg-white text-sm focus:outline-primary focus:ring-2 focus:ring-primary"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username, Email, or Phone Number"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text/60">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                className="w-full p-3 pr-12 rounded-lg border border-border bg-white text-sm focus:outline-primary focus:ring-2 focus:ring-primary"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text/50 hover:text-primary focus:outline-none"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m2 2 20 20" />
                    <path d="M6.5 6.5C3.8 8.4 2 12 2 12s3.5 7 10 7c1.7 0 3.2-.5 4.5-1.2" />
                    <path d="M10.7 5.1C11.1 5 11.6 5 12 5c6.5 0 10 7 10 7a15 15 0 0 1-2.1 3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button type="submit" className="w-full py-3 bg-primary hover:bg-primary-dark text-white font-medium text-sm rounded-lg transition-colors shadow-sm mt-2">
            Secure Log In
          </button>

          <p className="text-xs text-center text-text/50 pt-2">
            New to our community?{' '}
            <Link to="/register" className="text-primary hover:underline font-medium">Create profile instead</Link>
          </p>
        </form>
      </div>
    </div>
  );
}