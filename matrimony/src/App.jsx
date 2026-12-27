import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import TermsAndConditions from './pages/TermsAndConditions';
import PrivacyPolicy from './pages/PrivacyPolicy';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import MemberProfile from './pages/MemberProfile';
import VerifyAccount from './pages/VerifyAccount';
import AdminDashboard from './pages/AdminDashboard';
import AdminUserManagement from './pages/AdminUserManagement';
import AdminRenewals from './pages/AdminRenewals';
import AdminCreateUser from './pages/AdminCreateUser';
import Shortlist from './pages/Shortlist';
import Home from './pages/Home';
import AdminRoute from './admin/components/AdminRoute';
import { AdminLayout } from './admin/components/AdminLayout';
import { AdminRoute as AdminPermissionRoute } from './components/PermissionGate';
import AdminVerifications from './pages/AdminVerifications';
import AdminPhotos from './pages/AdminPhotos';
import AdminAnalytics from './pages/AdminAnalytics';
import AdminSettings from './pages/AdminSettings';
import AdminAuditLogs from './pages/AdminAuditLogs';
import AdminGroups from './pages/AdminGroups';
import AdminStaffManagement from './admin/pages/AdminStaffManagement';
import ChangePassword from './pages/ChangePassword';
import RenewalPending from './pages/RenewalPending';
import EventGallery from './pages/EventGallery';
import SuccessGallery from './pages/SuccessGallery';
import AdminEvents from './pages/AdminEvents';
import AdminSuccessStories from './pages/AdminSuccessStories';
import DeveloperBanner from './components/DeveloperBanner';

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Layout showFooter={true}><Home /><DeveloperBanner /></Layout>} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/terms-and-conditions" element={<PublicRoute><TermsAndConditions /></PublicRoute>} />
        <Route path="/privacy-policy" element={<PublicRoute><PrivacyPolicy /></PublicRoute>} />
        <Route path="/event-gallery" element={<Layout showFooter={true}><EventGallery /></Layout>} />
        <Route path="/success-gallery" element={<Layout showFooter={true}><SuccessGallery /></Layout>} />
        
        {/* Forced password change - accessible with token but before role/verification checks */}
        <Route path="/change-password" element={<ChangePassword />} />
        
        {/* Protected User Routes */}
        <Route path="/dashboard" element={<ProtectedRoute><Layout showFooter={true}><Dashboard /></Layout></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />
        <Route path="/shortlist" element={<ProtectedRoute><Layout><Shortlist /></Layout></ProtectedRoute>} />
        <Route path="/member/:id" element={<ProtectedRoute><Layout><MemberProfile/></Layout></ProtectedRoute>} />
        <Route path="/verify-account" element={<ProtectedRoute><Layout><VerifyAccount /></Layout></ProtectedRoute>} />
        <Route path="/renewal-pending" element={<ProtectedRoute><Layout showFooter={false}><RenewalPending /></Layout></ProtectedRoute>} />
        
        {/* Protected Admin Routes with AdminLayout */}
        <Route element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUserManagement />} />
          <Route path="/admin/verifications" element={<AdminVerifications />} />
          <Route path="/admin/renewals" element={<AdminRenewals />} />
          <Route path="/admin/photos" element={<AdminPhotos />} />
          <Route path="/admin/events" element={<AdminEvents />} />
          <Route path="/admin/success-stories" element={<AdminSuccessStories />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
          <Route path="/admin/create-user" element={<AdminPermissionRoute permissions={['users.create']}><AdminCreateUser /></AdminPermissionRoute>} />
          <Route path="/admin/admin/staff" element={<AdminStaffManagement />} />
          <Route path="/admin/admin/groups" element={<AdminGroups />} />
          <Route path="/admin/admin/settings" element={<AdminSettings />} />
          <Route path="/admin/admin/audit-logs" element={<AdminAuditLogs />} />
        </Route>
        
        {/* Catch-all */}
        <Route path="*" element={localStorage.getItem('token') ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}