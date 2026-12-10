import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../assets/logo.png';

export default function Sidebar({
  currentUser,
  user,
  activePage = 'home',
  categories = ['Hardware', 'Software', 'Network'],
  onLogout,
}) {
  const [ticketsOpen, setTicketsOpen] = useState(activePage === 'tickets');
  const [typesOpen, setTypesOpen] = useState(false);

  
  const activeUser = currentUser || user;
  const accessLevel = activeUser?.access_level ?? activeUser?.role_id ?? 1;
  const isAdminOrAgent = accessLevel >= 2;

  return (
    <div className="sidebar">
      <div className="brand">
        <span className="mark">
          <img
            src={logoImg}
            alt="WHT_RBT logo"
            style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '9px' }}
          />
        </span>
        <span>WHT_RBT</span>
      </div>

      <nav>
        <Link
          to="/dashboard"
          id="nav-home"
          className={activePage === 'home' ? 'active' : ''}
        >
          <svg viewBox="0 0 24 24">
            <path d="M3 11l9-8 9 8" />
            <path d="M5 10v10h14V10" />
          </svg>
          Home
        </Link>

       
        <div className={`nav-group ${ticketsOpen ? 'open' : ''}`} id="nav-group">
          <a
            href="#tickets"
            id="nav-tickets"
            className={`nav-parent ${activePage === 'tickets' ? 'active' : ''}`}
            aria-expanded={ticketsOpen}
            onClick={(e) => {
              e.preventDefault();
              setTicketsOpen(!ticketsOpen);
            }}
          >
            <svg viewBox="0 0 24 24">
              <path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3z" />
              <path d="M13 6v12" strokeDasharray="2 3" />
            </svg>
            Tickets
            <svg className="chev" viewBox="0 0 24 24">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </a>
          {ticketsOpen && (
            <div className="subnav">
              <Link to="/tickets?view=new">New Ticket</Link>
              <Link to="/tickets?view=mine">My Tickets</Link>
              <Link to="/tickets?view=open">Open</Link>
              <Link to="/tickets?view=progress">In Progress</Link>
              <Link to="/tickets?view=done">Resolved</Link>
              <Link to="/tickets?view=high">High Priority</Link>
              <Link to="/tickets?view=all">All Tickets</Link>
            </div>
          )}
        </div>

      
        <div className={`nav-group ${typesOpen ? 'open' : ''}`} id="type-group">
          <a
            href="#types"
            id="nav-types"
            className="nav-parent"
            aria-expanded={typesOpen}
            onClick={(e) => {
              e.preventDefault();
              setTypesOpen(!typesOpen);
            }}
          >
            <svg viewBox="0 0 24 24">
              <path d="M3 12V4h8l10 10-8 8z" />
              <circle cx="7.5" cy="8.5" r="1.2" />
            </svg>
            By Type
            <svg className="chev" viewBox="0 0 24 24">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </a>
          {typesOpen && (
            <div className="subnav" id="type-list">
              {categories.map((cat) => (
                <Link key={cat} to={`/tickets?view=type&type=${encodeURIComponent(cat)}`}>
                  {cat}
                </Link>
              ))}
            </div>
          )}
        </div>

       
        {isAdminOrAgent && (
          <>
            <Link
              to="/staff"
              id="nav-staff"
              className={`admin-only ${activePage === 'staff' ? 'active' : ''}`}
            >
              <svg viewBox="0 0 24 24">
                <circle cx="9" cy="8" r="3.5" />
                <path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6" />
                <circle cx="17" cy="9" r="2.5" />
                <path d="M17 14c2.5 0 4.5 1.8 4.5 4.5" />
              </svg>
              Staff
            </Link>
            <Link
              to="/employees"
              id="nav-employees"
              className={`admin-only ${activePage === 'employees' ? 'active' : ''}`}
            >
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5 20c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5" />
              </svg>
              Employees
            </Link>
          </>
        )}
      </nav>

      
      <div className="sidebar-user">
        <div className="who">
          <span id="me-name">{activeUser?.user_name || activeUser?.name || 'User'}</span>
          <small id="me-role">{activeUser?.role || ''}</small>
        </div>
        <Link
          to="/settings"
          id="nav-settings"
          className={activePage === 'settings' ? 'active' : ''}
        >
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
          </svg>
          Settings
        </Link>
        <a
          href="#logout"
          id="logout"
          onClick={(e) => {
            e.preventDefault();
            onLogout?.();
          }}
        >
          <svg viewBox="0 0 24 24">
            <path d="M9 4H5v16h4" />
            <path d="M16 8l4 4-4 4" />
            <path d="M20 12H9" />
          </svg>
          Log Out
        </a>
      </div>
    </div>
  );
}