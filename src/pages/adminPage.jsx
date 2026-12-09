import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/sidebar';
import IncidentBanner from '../components/incidentsection';
import StatCardsGrid from '../components/statcards';
import DashboardUsersTable from '../components/admindash/dashboarduserTable';
import LoginAttemptsTable from '../components/admindash/loginattemptTable';
import '../styles/theme.css';
import '../styles/dash.css';
import '../styles/dark.css';

const TABS = [
  { id: 'tickets', label: 'All Tickets' },
  { id: 'incidents', label: 'Incidents' },
  { id: 'users', label: 'Users' },
  { id: 'attempts', label: 'Login Attempts' },
];
function getPriorityPillClass(priority = '') {
  const p = priority.toLowerCase();
  if (p === 'high') return 'pill pill-high';
  if (p === 'medium') return 'pill pill-medium';
  if (p === 'low') return 'pill pill-low';
  return 'pill';
}

function getStatusPillClass(status = '') {
  const s = status.toLowerCase();
  if (s === 'open') return 'pill pill-open';
  if (s === 'in progress' || s === 'progress') return 'pill pill-progress';
  if (s === 'resolved' || s === 'closed' || s === 'done') return 'pill pill-done';
  return 'pill';
}

function computeTicketStats(tickets) {
  const list = Array.isArray(tickets) ? tickets : tickets?.tickets || [];
  return list.reduce(
    (acc, t) => {
      acc.total += 1;
      const st = (t.status || '').toLowerCase();
      if (st === 'open') acc.open += 1;
      else if (st === 'in progress' || st === 'progress') acc.progress += 1;
      else if (st === 'resolved' || st === 'closed' || st === 'done') acc.done += 1;
      return acc;
    },
    { total: 0, open: 0, progress: 0, done: 0 }
  );
}

export default function AdminPage({
  currentUser,
  api,
  onLogout,
  timeAgo,
  renderTicketTable,
  renderIncidents,
}) {
  const [activeTab, setActiveTab] = useState('tickets');
  const [stats, setStats] = useState({ total: 0, open: 0, progress: 0, done: 0 });
  const [incidents, setIncidents] = useState([]);
  const [dismissedKey] = useState(() => {
    try {
      return sessionStorage.getItem('wr_incident_dismissed') || '';
    } catch {
      return '';
    }
  });

  // Cache tab data so switching tabs is instant
  const cacheRef = useRef({});
  const [tabData, setTabData] = useState([]);
  const [tabLoading, setTabLoading] = useState(true);
  const [tabError, setTabError] = useState(null);

  const isAdmin = (currentUser?.access_level ?? currentUser?.role_id ?? 1) >= 3;

  // Single parallel fetch on mount for overview stats, initial tickets tab, and incidents
  useEffect(() => {
    let isMounted = true;
    if (!isAdmin) return;

    async function initAdminDashboard() {
      setTabLoading(true);
      setTabError(null);

      const [ticketsRes, incidentsRes] = await Promise.allSettled([
        api('/tickets'),
        api('/incidents'),
      ]);

      if (!isMounted) return;

      if (ticketsRes.status === 'fulfilled') {
        const raw = ticketsRes.value;
        const list = Array.isArray(raw) ? raw : raw?.tickets || [];
        setStats(computeTicketStats(list));
        cacheRef.current.tickets = list;
        setTabData(list);
      } else {
        setTabError(ticketsRes.reason?.message || 'Failed to load tickets.');
      }

      if (incidentsRes.status === 'fulfilled') {
        const rawInc = incidentsRes.value;
        const incList = Array.isArray(rawInc) ? rawInc : rawInc?.incidents || [];
        cacheRef.current.incidents = incList;
        setIncidents(incList);
      }

      setTabLoading(false);
    }

    initAdminDashboard();
    return () => {
      isMounted = false;
    };
  }, [isAdmin, api]);

  
  const loadTab = useCallback(
    async (tabName) => {
      setActiveTab(tabName);
      setTabError(null);

      if (cacheRef.current[tabName] && tabName !== 'incidents') {
        setTabData(cacheRef.current[tabName]);
        setTabLoading(false);
        return;
      }

      setTabLoading(true);
      try {
        let raw;
        if (tabName === 'tickets') raw = await api('/tickets');
        else if (tabName === 'incidents') raw = await api('/incidents');
        else if (tabName === 'users') raw = await api('/users');
        else if (tabName === 'attempts') raw = await api('/login-attempts');

        const list = Array.isArray(raw)
          ? raw
          : raw?.tickets || raw?.incidents || raw?.users || raw?.attempts || [];

        cacheRef.current[tabName] = list;
        if (tabName === 'incidents') {
          setIncidents(list);
        }
        setTabData(list);
      } catch (err) {
        setTabError(err.message || 'Failed to load data.');
      } finally {
        setTabLoading(false);
      }
    },
    [api]
  );

  const renderTabContent = () => {
    if (tabLoading) return <div className="empty">Loading...</div>;
    if (tabError) return <div className="msg error">{tabError}</div>;

    if (activeTab === 'tickets') {
      if (renderTicketTable) return renderTicketTable(tabData || []);
      if (!tabData?.length) return <div className="empty">No tickets found.</div>;
      return (
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>ID</th>
                <th>Subject</th>
                <th>Type</th>
                <th>Priority</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tabData.map((t) => (
                <tr key={t.ticket_id}>
                  <td className="muted">#{t.ticket_id}</td>
                  <td>
                    <Link to={`/ticket?id=${t.ticket_id}`}>
                      {t.subject || t.title}
                    </Link>
                  </td>
                  <td>{t.category_name || t.type || '-'}</td>
                  <td>
                    <span className={getPriorityPillClass(t.priority)}>
                      {t.priority || '-'}
                    </span>
                  </td>
                  <td>
                    <span className={getStatusPillClass(t.status)}>
                      {t.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (activeTab === 'incidents') {
      if (renderIncidents) return renderIncidents(tabData || []);
      if (!tabData?.length) return <div className="empty">No active incidents detected.</div>;
      return (
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Reason</th>
                <th>Ticket Count</th>
              </tr>
            </thead>
            <tbody>
              {tabData.map((inc, idx) => (
                <tr key={idx}>
                  <td>{inc.reason}</td>
                  <td>{inc.count ?? inc.tickets?.length ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (activeTab === 'users') {
      return <DashboardUsersTable users={tabData || []} />;
    }

    if (activeTab === 'attempts') {
      return <LoginAttemptsTable attempts={tabData || []} timeAgo={timeAgo} />;
    }

    return null;
  };

  return (
    <div className="app-shell">
      <Sidebar currentUser={currentUser} activePage="home" onLogout={onLogout} />

      <div className="main-container">
        <header>
          <div className="header-title">Admin Dashboard Overview</div>
          <Link className="btn-msg" to="/tickets?view=new">
            + New Ticket
          </Link>
        </header>

        <div className="content">
          <IncidentBanner
            incidents={incidents}
            dismissedKey={dismissedKey}
            onViewIncidents={() => loadTab('incidents')}
          />

          <StatCardsGrid stats={stats} />

          <div className="ticket-section">
            <div className="tabs">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`tab ${activeTab === t.id ? 'active' : ''}`}
                  onClick={() => loadTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div id="tab-body">{renderTabContent()}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
