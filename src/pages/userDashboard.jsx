import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/sidebar';
import Header from '../components/header';
import StatCards from '../components/statcards';
import IncidentsSection from '../components/incidentsection';
import RecentTicketsSection from '../components/recentTix';
import { api as defaultApi } from '../utils/api';

import '../styles/theme.css';
import '../styles/dash.css';
import '../styles/dark.css';

export default function UserDashboardPage({ currentUser, api = defaultApi, onLogout }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(currentUser || null);
  const [tickets, setTickets] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [categories, setCategories] = useState(['Hardware', 'Software', 'Network']);

  const [loadingTickets, setLoadingTickets] = useState(true);
  const [ticketsError, setTicketsError] = useState('');
  const [loadingIncidents, setLoadingIncidents] = useState(false);
  const [incidentsError, setIncidentsError] = useState('');

  useEffect(() => {
    if (currentUser) setUser(currentUser);
  }, [currentUser]);

  
  useEffect(() => {
    try {
      const t = localStorage.getItem('wr_theme') || 'light';
      const isDark =
        t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    } catch (e) {
      console.error(e);
    }
  }, []);

  
  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        const activeUser = currentUser || (await api('/me'));
        if (!isMounted) return;
        setUser(activeUser);

       
        try {
          const rawTickets = await api('/tickets');
          const ticketList = Array.isArray(rawTickets) ? rawTickets : rawTickets?.tickets || [];
          if (isMounted) {
            setTickets(ticketList);
            const uniqueTypes = [
              ...new Set(ticketList.map((t) => t.type || t.category || t.category_name).filter(Boolean)),
            ];
            if (uniqueTypes.length > 0) setCategories(uniqueTypes);
          }
        } catch (err) {
          if (isMounted) setTicketsError(err.message || 'Failed to load tickets.');
        } finally {
          if (isMounted) setLoadingTickets(false);
        }

        
        if ((activeUser?.access_level ?? activeUser?.role_id ?? 1) >= 2) {
          setLoadingIncidents(true);
          try {
            const rawIncidents = await api('/incidents');
            const incidentList = Array.isArray(rawIncidents)
              ? rawIncidents
              : rawIncidents?.incidents || [];
            if (isMounted) setIncidents(incidentList);
          } catch (err) {
            if (isMounted) setIncidentsError(err.message || 'Failed to load incidents.');
          } finally {
            if (isMounted) setLoadingIncidents(false);
          }
        }
      } catch {
        if (onLogout) onLogout();
        else navigate('/login', { replace: true });
      }
    }

    loadDashboard();
    return () => {
      isMounted = false;
    };
  }, [currentUser, api, onLogout, navigate]);

  const safeTickets = Array.isArray(tickets) ? tickets : [];
  const stats = safeTickets.reduce(
    (acc, t) => {
      acc.total += 1;
      const status = (t.status || '').toLowerCase();
      if (status === 'open') {
        acc.open += 1;
        acc.pending += 1;
      } else if (status === 'in progress' || status === 'progress') {
        acc.progress += 1;
        acc.pending += 1;
      } else if (status === 'done' || status === 'resolved' || status === 'closed') {
        acc.done += 1;
      }
      return acc;
    },
    { total: 0, open: 0, progress: 0, pending: 0, done: 0 }
  );

  const handleLogoutClick = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem('token');
      navigate('/login', { replace: true });
    }
  };

  const isAgentOrAdmin = (user?.access_level ?? user?.role_id ?? 1) >= 2;

  return (
    <div className="app-shell" data-inplace>
      <Sidebar
        currentUser={user}
        user={user}
        activePage="home"
        categories={categories}
        onLogout={handleLogoutClick}
      />

      <div className="main-container">
        <Header title="Dashboard Overview" />

        <div className="content">
          <StatCards stats={stats} loading={loadingTickets} />

          {isAgentOrAdmin && (
            <IncidentsSection
              incidents={incidents}
              loading={loadingIncidents}
              error={incidentsError}
            />
          )}

          <RecentTicketsSection
            tickets={safeTickets}
            isAgentOrAdmin={isAgentOrAdmin}
            loading={loadingTickets}
            error={ticketsError}
          />
        </div>
      </div>
    </div>
  );
}
