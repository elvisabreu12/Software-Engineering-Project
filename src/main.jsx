import React, { useState, useEffect, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from 'react-router-dom';
import { api } from './utils/api';

// Pages
import LoginPage from './pages/loginpage';
import RegisterPage from './pages/registerpage';
import AboutPage from './pages/Aboutpage';
import HomePage from './pages/homepage.jsx';
import StaffPage from './pages/staffPage';
import EmployeesPage from './pages/employeepage';
import UserDashboardPage from './pages/userDashboard';
import AdminDashboardPage from './pages/adminPage';
import TicketQueuePage from './pages/tixQPage';
import SettingsPage from './pages/settings';
import ProfilePage from './pages/profile';
import TicketDetailPage from './pages/tixDetails'

// Global Styles
import './styles/theme.css';

import './styles/dark.css';

/**
 * Route guard that enforces minimum access_level (1 = User, 2 = Staff/Agent, 3 = Admin)
 */
function ProtectedRoute({ user, loadingAuth, minLevel = 1, children }) {
  if (loadingAuth) {
    return (
      <div className="app-shell">
        <div className="main-container">
          <div className="content">
            <div className="empty">Loading session...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const userLevel = user.access_level ?? user.role_id ?? 1;
  if (userLevel < minLevel) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function AppRoutes() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const navigate = useNavigate();

  
  useEffect(() => {
    try {
      const t = localStorage.getItem('wr_theme') || 'light';
      const isDark =
        t === 'dark' ||
        (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    } catch (e) {
      console.error(e);
    }
  }, []);

  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setCurrentUser(null);
      setLoadingAuth(false);
      return;
    }

    try {
      const me = await api('/me');
      setCurrentUser(me);
    } catch {
      localStorage.removeItem('token');
      setCurrentUser(null);
    } finally {
      setLoadingAuth(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    setCurrentUser(null);
    navigate('/login', { replace: true });
  }, [navigate]);

  const handleClearChat = useCallback(() => {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith('wr_chat'))
        .forEach((k) => localStorage.removeItem(k));
    } catch {
      
    }
  }, []);

  const isAdmin = (currentUser?.access_level ?? currentUser?.role_id ?? 1) >= 3;

  return (
    <Routes>
      
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />

      
      <Route path="/login" element={<LoginPage onLoginSuccess={fetchMe} />} />
      <Route path="/register" element={<RegisterPage onLoginSuccess={fetchMe} />} />

      
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute user={currentUser} loadingAuth={loadingAuth} minLevel={1}>
            {isAdmin ? (
              <AdminDashboardPage
                currentUser={currentUser}
                api={api}
                onLogout={handleLogout}
              />
            ) : (
              <UserDashboardPage
                currentUser={currentUser}
                api={api}
                onLogout={handleLogout}
              />
            )}
          </ProtectedRoute>
        }
      />

      
      <Route
        path="/tickets"
        element={
          <ProtectedRoute user={currentUser} loadingAuth={loadingAuth} minLevel={1}>
            <TicketQueuePage
              currentUser={currentUser}
              api={api}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      
      <Route
        path="/ticket"
        element={
          <ProtectedRoute user={currentUser} loadingAuth={loadingAuth} minLevel={1}>
            <TicketDetailPage
              currentUser={currentUser}
              api={api}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />
      

      
      <Route
        path="/profile"
        element={
          <ProtectedRoute user={currentUser} loadingAuth={loadingAuth} minLevel={1}>
            <ProfilePage
              currentUser={currentUser}
              setCurrentUser={setCurrentUser}
              api={api}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

    
      <Route
        path="/settings"
        element={
          <ProtectedRoute user={currentUser} loadingAuth={loadingAuth} minLevel={1}>
            <SettingsPage
              currentUser={currentUser}
              setCurrentUser={setCurrentUser}
              api={api}
              onClearChat={handleClearChat}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      
      <Route
        path="/staff"
        element={
          <ProtectedRoute user={currentUser} loadingAuth={loadingAuth} minLevel={3}>
            <StaffPage
              currentUser={currentUser}
              api={api}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      
      <Route
        path="/employees"
        element={
          <ProtectedRoute user={currentUser} loadingAuth={loadingAuth} minLevel={3}>
            <EmployeesPage
              currentUser={currentUser}
              api={api}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}


ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);


<UserDashboardPage
  currentUser={currentUser}
  api={api}
  onLogout={handleLogout}
/>