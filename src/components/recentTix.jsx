import React from 'react';
import { Link } from 'react-router-dom';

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

export default function RecentTix({ tickets = [], isAgentOrAdmin, loading, error }) {
  const safeTickets = Array.isArray(tickets) ? tickets : [];
  const recentTickets = safeTickets.slice(0, 5);

  return (
    <div className="ticket-section">
      <div className="section-head">
        <div>
          <h3>Recent Tickets</h3>
          <div className="section-sub" id="recent-sub">
            {isAgentOrAdmin ? 'All tickets' : 'Tickets you created'}
          </div>
        </div>
        <Link to="/tickets?view=all" className="btn-light" style={{ textDecoration: 'none' }}>
          View all
        </Link>
      </div>

      <div id="recent" className="table-wrap">
        {loading && <div className="empty">Loading...</div>}
        {error && <div className="msg error">{error}</div>}
        {!loading && !error && recentTickets.length === 0 && (
          <div className="empty">No tickets found.</div>
        )}
        {!loading && !error && recentTickets.length > 0 && (
          <table className="tbl">
            <thead>
              <tr>
                <th>ID</th>
                <th>Subject</th>
                <th>Type</th>
                <th>Status</th>
                <th>Priority</th>
                {isAgentOrAdmin && <th>Requester</th>}
              </tr>
            </thead>
            <tbody>
              {recentTickets.map((t, index) => {
                const ticketId = t.ticket_id ?? t.id ?? index;
                return (
                  <tr key={ticketId}>
                    <td className="muted">#{ticketId}</td>
                    <td>
                      <Link to={`/ticket?id=${ticketId}`}>{t.title || t.subject}</Link>
                    </td>
                    <td>{t.category_name || t.type || t.category || '-'}</td>
                    <td>
                      <span className={getStatusPillClass(t.status)}>
                        {t.status}
                      </span>
                    </td>
                    <td>
                      <span className={getPriorityPillClass(t.priority)}>
                        {t.priority || '-'}
                      </span>
                    </td>
                    {isAgentOrAdmin && (
                      <td>{t.requester_name || t.created_by || t.user_name || '-'}</td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}