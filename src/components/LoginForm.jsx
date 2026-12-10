import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function LoginForm({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_email: email,
          user_password: password,
        }),
      });

      
      const text = await response.text();
      const data = text ? JSON.parse(text) : null;

      if (!response.ok) {
        throw new Error(data?.detail || data?.message || 'Login failed');
      }

     
      localStorage.setItem('token', data.access_token);

      
      if (onLoginSuccess) {
        await onLoginSuccess();
      }
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <h1>Welcome back</h1>
      <p className="sub">Log in to your account to continue.</p>

      <form id="login-form" onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input
          type="email"
          id="email"
          name="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="password">Password</label>
        <input
          type="password"
          id="password"
          name="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && (
          <div id="error" className="error">
            {error}
          </div>
        )}

        <div className="wrap">
          <button type="submit" id="submit-btn" disabled={isLoading}>
            {isLoading ? 'Logging in...' : 'Submit'}
          </button>
        </div>
      </form>

      <p className="alt">
        Not registered? <Link to="/register">Create an account</Link> &middot;{' '}
        <Link to="/">Home</Link>
      </p>
    </>
  );
}
