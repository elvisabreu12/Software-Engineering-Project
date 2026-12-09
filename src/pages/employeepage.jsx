import React, { useState, useEffect, useMemo } from 'react';
import Sidebar from '../components/sidebar';
import EmployeeTable from '../components/employees';
import '../styles/theme.css';
import '../styles/dash.css';
import '../styles/dark.css';

export default function employeespage({ currentUser, api, onLogout }) {
  const [people, setPeople] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sync saved theme
  useEffect(() => {
    try {
      const t = localStorage.getItem('wr_theme') || 'light';
      const isDark =
        t === 'dark' ||
        (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    } catch (e) {
      
    }
  }, []);

  
  useEffect(() => {
    let isMounted = true;

    async function fetchEmployees() {
      if (!currentUser || currentUser.role_id !== 3) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const users = await api('/users');
        if (isMounted) {
          setPeople(users.filter((u) => u.role === 'End User'));
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load employees.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchEmployees();
    return () => {
      isMounted = false;
    };
  }, [currentUser, api]);

  
  const filteredPeople = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return people;

    return people.filter(
      (p) =>
        p.user_name.toLowerCase().includes(q) ||
        (p.user_email || '').toLowerCase().includes(q) ||
        (p.user_team || '').toLowerCase().includes(q)
    );
  }, [people, searchQuery]);

  return (
    <div className="app-shell">
      <Sidebar
        currentUser={currentUser}
        activePage="employees"
        onLogout={onLogout}
      />

      <div className="main-container">
        <header>
          <div className="header-title">Employees</div>
        </header>

        <div className="content">
          <div className="ticket-section">
            <div className="section-head">
              <div>
                <h3>Employees (end users)</h3>
                <div className="section-sub" id="count" style={{ marginBottom: 0 }}>
                  {loading
                    ? 'Loading...'
                    : `${filteredPeople.length} of ${people.length} shown`}
                </div>
              </div>
              <input
                id="search"
                className="search"
                type="text"
                placeholder="Search name, email or team"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div id="people">
              <EmployeeTable
                users={filteredPeople}
                loading={loading}
                error={error}
                emptyMessage="No employees found."
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}