import React from 'react';
import WHT_RBT from '../assets/logo.png';

export default function Navbar({ activePage = 'home' }) {
  return (
    <div className="nav">
      <div className="wrap">
        <a className="brand" href="/">
          <span className="mark">
            <img src={WHT_RBT} alt="WHT_RBT logo" />
          </span>
          WHT_RBT
        </a>
        <ul>
          <li><a href="/" className={activePage === 'home' ? 'active' : ''}>Home</a></li>
          <li><a href="#features" className={activePage === 'features' ? 'active' : ''}>Features</a></li>
          <li><a href="/about" className={activePage === 'about' ? 'active' : ''}>About</a></li>
          <li><a href="/login" className={activePage === 'login' ? 'active' : ''}>Log in</a></li>
          <li><a href="/register" className={activePage === 'register' ? 'active' : ''}>Register</a></li>
          <li><a className="btn" href="/register">Get started</a></li>
        </ul>
      </div>
    </div>
  );
}