import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../../utils/api';

export default function AdminRoute({ children }) {
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const fetchAdmin = async () => {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await axios.get(`${API_URL}/admin/auth/me/`, {
          headers: { Authorization: `Token ${token}` }
        });
        setAdminUser(res.data.user);
      } catch (err) {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };
    fetchAdmin();
  }, []);

  if (loading) return (
    <div className="flex justify-center py-24">
      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"/>
    </div>
  );
  
  if (!adminUser) return <Navigate to="/admin/login" state={{ from: location }} replace />;

  return children;
}