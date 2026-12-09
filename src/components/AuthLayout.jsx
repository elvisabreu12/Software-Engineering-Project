import React from 'react';
import WHT_RBT from '../assets/logo.png';

export default function AuthLayout({ activePage, children }) {
  return (
    <div className="auth">
      {/* Left side: logo and text */}
      <div className="auth-brand">
        <a className="brand" href="/">
          <span className="mark">
            <img src={WHT_RBT} alt="WHT_RBT logo" />
          </span>
          WHT_RBT
        </a>
        <div>
          <h2>IT support that remembers.</h2>
          <p className="lead">
            Report a problem, follow it to the fix, and get answers from tickets
            the team has already solved.
          </p>
          <ul>
            <li>Create and track tickets in one place</li>
            <li>Talk with IT right on the ticket</li>
            <li>Get suggestions from past solutions</li>
          </ul>
        </div>
        <small>WHT_RBT &middot; WHT_RBT LLC</small>
      </div>

      {/* Right side: navigation + card content */}
      <div className="auth-form">
        <div className="auth-top">
          <a href="/">Home</a>
          <a href="/about">About</a>
          <a href="/login" className={activePage === 'login' ? 'on' : ''}>
            Login
          </a>
          <a href="/register" className={activePage === 'register' ? 'on' : ''}>
            Register
          </a>
        </div>

        <div className="auth-card">{children}</div>
      </div>
    </div>
  );
}