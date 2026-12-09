import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/sidebar';
import Header from '../components/header';
import NewTicketForm from '../components/TixQueue/newtix';
import TicketFilters from '../components/TixQueue/tixFilters';
import TicketTable from '../components/TixQueue/TixTable';
import { api as defaultApi } from '../utils/api';

import '../styles/theme.css';
import '../styles/dash.css';
import '../styles/dark.css';

const BASE_VIEWS = {
  new: { title: 'Tickets', head: 'Your recent tickets', sub: 'Tickets you created' },
  mine: { title: 'My Tickets', head: 'My Tickets', sub: 'Tickets you created' },
  open: { title: 'Open Tickets', head: 'Open Tickets', sub: 'Waiting for IT' },
  pending: { title: 'Pending Tickets', head: 'Pending Tickets', sub: 'Open or in progress' },
  progress: { title: 'In Progress', head: 'In Progress', sub: 'IT is working on these' },
  done: { title: 'Resolved Tickets', head: 'Resolved Tickets', sub: 'Resolved or closed' },
  high: { title: 'High Priority', head: 'High Priority', sub: 'Marked High priority' },
  all: { title: 'Tickets', head: 'Ticket History', sub: '' },
};

function getStatusGroup(status = '') {
  const s = status.toLowerCase();
  if (s === 'open') return 'open';
  if (s === 'in progress' || s === 'progress') return 'progress';
  if (s === 'resolved' || s === 'closed' || s === 'done') return 'done';
  return s;
}

export default function TixQPage({ currentUser, api = defaultApi, onLogout }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(currentUser || null);
  const [allTickets, setAllTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateDaysFilter, setDateDaysFilter] = useState('');

  
  useEffect(() => {
    if (currentUser) setUser(currentUser);
  }, [currentUser]);

  
  const typeName = searchParams.get('type') || '';
  const isEmbed = Boolean(searchParams.get('embed'));

  const viewsMap = useMemo(() => {
    if (!typeName) return BASE_VIEWS;
    return {
      ...BASE_VIEWS,
      type: {
        title: `${typeName} Tickets`,
        head: `${typeName} Tickets`,
        sub: `Tickets filed under ${typeName}`,
      },
    };
  }, [typeName]);

  const wantedView = searchParams.get('view');
  const view = viewsMap[wantedView] ? wantedView : 'all';
  const currentViewMeta = viewsMap[view];
  const isStatusView = ['open', 'progress', 'done', 'pending'].includes(view);

  
  useEffect(() => {
    try {
      const t = localStorage.getItem('wr_theme') || 'light';
      const isDark =
        t === 'dark' ||
        (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
      if (isEmbed) {
        document.documentElement.classList.add('embed');
      }
    } catch (e) {
      console.error(e);
    }
  }, [isEmbed]);

  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);
      const raw = await api('/tickets');
      const list = Array.isArray(raw) ? raw : raw?.tickets || [];
      setAllTickets(list);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load tickets.');
    } finally {
      setLoading(false);
    }
  }, [api]);

  
  useEffect(() => {
    let isMounted = true;

    async function init() {
      try {
        const activeUser = currentUser || (await api('/me'));
        if (!isMounted) return;
        setUser(activeUser);
        await fetchTickets();
      } catch {
        if (onLogout) onLogout();
        else navigate('/login', { replace: true });
      }
    }

    init();
    return () => {
      isMounted = false;
    };
  }, [currentUser, api, fetchTickets, onLogout, navigate]);

  const isStaff = (user?.access_level ?? user?.role_id ?? 1) >= 2;

  const isMine = useCallback(
    (t) => {
      if (!user) return false;
      if (t.created_by_id != null && user.user_id != null) {
        return t.created_by_id === user.user_id;
      }
      return t.created_by === user.user_name;
    },
    [user]
  );

  const inView = useCallback(
    (t) => {
      if (view === 'mine' || view === 'new') return isMine(t);
      if (view === 'pending') return getStatusGroup(t.status) !== 'done';
      if (view === 'open' || view === 'progress' || view === 'done') {
        return getStatusGroup(t.status) === view;
      }
      if (view === 'high') return t.priority === 'High';
      if (view === 'type') {
        return (t.category || t.category_name || '').toLowerCase() === typeName.toLowerCase();
      }
      return true;
    },
    [view, isMine, typeName]
  );

  
  const baseTickets = useMemo(() => {
    const safeList = Array.isArray(allTickets) ? allTickets : [];
    const q = searchQuery.trim().toLowerCase();
    const days = Number(dateDaysFilter || 0);
    const since = !days
      ? 0
      : days === 1
      ? new Date().setHours(0, 0, 0, 0)
      : Date.now() - days * 86400000;

    return safeList.filter((t) => {
      if (!inView(t)) return false;
      if (
        q &&
        !(t.title || t.subject || '').toLowerCase().includes(q) &&
        !(t.category || t.category_name || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      if (priorityFilter && t.priority !== priorityFilter) return false;
      if (since && new Date(t.created || t.created_at).getTime() < since) return false;
      return true;
    });
  }, [allTickets, inView, searchQuery, priorityFilter, dateDaysFilter]);

  
  const visibleTickets = useMemo(() => {
    if (isStatusView || !statusFilter) return baseTickets;
    return baseTickets.filter((t) => t.status === statusFilter);
  }, [baseTickets, isStatusView, statusFilter]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setPriorityFilter('');
    setStatusFilter('');
    setDateDaysFilter('');
  };

  const handleLogoutClick = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem('token');
      navigate('/login', { replace: true });
    }
  };

  const historySubtitle =
    view === 'all'
      ? isStaff
        ? 'All tickets'
        : 'Tickets you created'
      : currentViewMeta.sub;

  return (
    <div className="app-shell">
      {!isEmbed && (
        <Sidebar currentUser={user} user={user} activePage="tickets" onLogout={handleLogoutClick} />
      )}

      <div className="main-container">
        <Header
          title={currentViewMeta.title}
          actionLabel={view === 'new' ? null : '+ New Ticket'}
          actionHref="/tickets?view=new"
        />

        <div className="content">
          
          {view === 'new' && <NewTicketForm onTicketCreated={fetchTickets} />}

          
          <div className="ticket-section">
            <div className="section-head">
              <div>
                <h3 id="history-title">{currentViewMeta.head}</h3>
                <div className="section-sub" id="history-sub">
                  {historySubtitle}
                </div>
              </div>
              <input
                id="search"
                className="search"
                type="text"
                placeholder="Search by title or type"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <TicketFilters
              baseTickets={baseTickets}
              isStatusView={isStatusView}
              priority={priorityFilter}
              status={statusFilter}
              days={dateDaysFilter}
              onPriorityChange={setPriorityFilter}
              onStatusChange={setStatusFilter}
              onDaysChange={setDateDaysFilter}
              onReset={handleResetFilters}
            />

            <div id="history">
              <TicketTable
                tickets={visibleTickets}
                showCreator={isStaff}
                loading={loading}
                error={error}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
