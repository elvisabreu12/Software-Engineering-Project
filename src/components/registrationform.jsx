import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function RegisterForm({ onLoginSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
     
      const regResponse = await fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_name: name,
          user_email: email,
          user_password: password,
        }),
      });

      const regText = await regResponse.text();
      const regData = regText ? JSON.parse(regText) : null;

      if (!regResponse.ok) {
        throw new Error(regData?.detail || regData?.message || 'Registration failed');
      }

      
      const loginResponse = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_email: email,
          user_password: password,
        }),
      });

      const loginText = await loginResponse.text();
      const loginData = loginText ? JSON.parse(loginText) : null;

      if (!loginResponse.ok) {
        throw new Error(loginData?.detail || loginData?.message || 'Auto-login failed');
      }

     
      localStorage.setItem('token', loginData.access_token);

      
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
      <h1>Create your account</h1>
      <p className="sub">It only takes a minute.</p>

      <form id="register-form" onSubmit={handleSubmit}>
        <label htmlFor="name">Full name</label>
        <input
          type="text"
          id="name"
          name="name"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <label htmlFor="email">Email</label>
        <input
          type="email"
          id="email"
          name="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="password">Password</label>
        <input
          type="password"
          id="password"
          name="password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <label htmlFor="confirm-password">Confirm password</label>
        <input
          type="password"
          id="confirm-password"
          name="confirm-password"
          placeholder="Repeat your password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />

        {error && (
          <div id="error" className="error">
            {error}
          </div>
        )}

        <div className="wrap">
          <button type="submit" id="submit-btn" disabled={isLoading}>
            {isLoading ? 'Creating account...' : 'Register'}
          </button>
        </div>
      </form>

      <p className="alt">
        Already have an account? <Link to="/login">Login here</Link> &middot;{' '}
        <Link to="/">Home</Link>
      </p>
    </>
  );
}