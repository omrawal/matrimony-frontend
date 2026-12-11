import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { API_URL } from '../utils/api';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const loginRes = await axios.post(`${API_URL}/login/`, { username, password });
      localStorage.setItem('token', loginRes.data.token);
      localStorage.setItem('user_id', loginRes.data.user_id);
      const userRes = await axios.get(`${API_URL}/me/`, {
        headers: { Authorization: `Token ${loginRes.data.token}` }
      });

      // Redirect based on verification status
      if (userRes.data.is_verified) {
        navigate('/dashboard');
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
            <input
              type="password"
              className="w-full p-3 rounded-lg border border-border bg-white text-sm focus:outline-primary focus:ring-2 focus:ring-primary"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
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