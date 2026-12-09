import React, { useState, useEffect, useMemo } from 'react';
import Sidebar from '../components/sidebar';
import StaffCard from '../components/staffCard';
import '../styles/theme.css';
import '../styles/dash.css';
import '../styles/dark.css';

export default function StaffPage({ currentUser, api, onLogout }) {
  const [people, setPeople] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  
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

    async function fetchStaff() {
      if (!currentUser || currentUser.role_id !== 3) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const allUsers = await api('/users');
        const staffUsers = allUsers.filter((u) => u.role !== 'End User');

        const staffWithSkills = await Promise.all(
          staffUsers.map(async (u) => {
            try {
              const profile = await api(`/users/${encodeURIComponent(u.user_id)}/profile`);
              return { ...u, skills: profile.skills || [] };
            } catch (e) {
              return { ...u, skills: [] };
            }
          })
        );

        if (isMounted) {
          setPeople(staffWithSkills);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load staff.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchStaff();
    return () => {
      isMounted = false;
    };
  }, [currentUser, api]);

 
  const availableRoles = useMemo(() => {
    return Array.from(new Set(people.map((p) => p.role).filter(Boolean)));
  }, [people]);


  const filteredPeople = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return people.filter((p) => {
      const matchesRole = !selectedRole || p.role === selectedRole;
      const matchesQuery =
        !q ||
        p.user_name.toLowerCase().includes(q) ||
        (p.user_email || '').toLowerCase().includes(q) ||
        p.skills.some((s) => s.skill.toLowerCase().includes(q));

      return matchesRole && matchesQuery;
    });
  }, [people, selectedRole, searchQuery]);

  return (
    <div className="app-shell">
      <Sidebar currentUser={currentUser} activePage="staff" onLogout={onLogout} />

      <div className="main-container">
        <header>
          <div className="header-title">Staff</div>
        </header>

        <div className="content">
          <div className="ticket-section">
            <div className="section-head">
              <div>
                <h3>Administrators and agents</h3>
                <div className="section-sub" id="count" style={{ marginBottom: 0 }}>
                  {loading
                    ? 'Loading...'
                    : `${filteredPeople.length} of ${people.length} shown`}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <label className="tv-chip">
                  Role:{' '}
                  <select
                    id="f-role"
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                  >
                    <option value="">All roles</option>
                    {availableRoles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </label>

                <input
                  id="search"
                  className="search"
                  type="text"
                  placeholder="Search name, email or skill"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div id="people">
              {loading ? (
                <div className="empty">Loading...</div>
              ) : error ? (
                <div className="msg error">{error}</div>
              ) : filteredPeople.length === 0 ? (
                <div className="empty">No one matches.</div>
              ) : (
                <div className="person-grid">
                  {filteredPeople.map((person) => (
                    <StaffCard key={person.user_id} person={person} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}