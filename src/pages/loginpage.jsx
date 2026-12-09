import React, { useEffect } from 'react';
import '../styles/theme.css';
import '../styles/loginpage.css';
import '../styles/dark.css';
import AuthLayout from '../components/AuthLayout';
import LoginForm from '../components/LoginForm';

export default function LoginPage({ onLoginSuccess }) {
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('wr_theme') || 'light';
      const isDark =
        savedTheme === 'dark' ||
        (savedTheme === 'system' &&
          window.matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    } catch (e) {
      
    }
  }, []);

  return (
    <AuthLayout activePage="login">
      <LoginForm onLoginSuccess={onLoginSuccess} />
    </AuthLayout>
  );
}