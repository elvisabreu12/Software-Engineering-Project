import React, { useEffect } from 'react';
import '../styles/theme.css';
import '../styles/loginpage.css';
import '../styles/dark.css';
import AuthLayout from '../components/AuthLayout';
import RegisterForm from '../components/registrationform';

export default function RegisterPage({ onLoginSuccess }) {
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
    <AuthLayout activePage="register">
      <RegisterForm onLoginSuccess={onLoginSuccess} />
    </AuthLayout>
  );
}