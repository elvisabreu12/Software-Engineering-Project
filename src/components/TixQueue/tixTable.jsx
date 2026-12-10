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

function getPriorityRowStyle(priority = '') {
  const p = priority.toLowerCase();
  if (p === 'high') return { borderLeft: '4px solid #B3261E' };
  if (p === 'medium') return { borderLeft: '4px solid #9A5B00' };
  if (p === 'low') return { borderLeft: '4px solid #1E7A3C' };
  return {};
}

export default function TixTable({ tickets = [], showCreator = false, loading, error }) {
  if (loading) {
    return <div className="empty">Loading...</div>;
  }

  if (error) {
    return <div className="msg error">{error}</div>;
  }

  const safeTickets = Array.isArray(tickets) ? tickets : [];

  if (safeTickets.length === 0) {
    return <div className="empty">No tickets found.</div>;
  }

  return (
    <div className="table-wrap">
      <table className="tbl">
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
            {showCreator && <th>Created by</th>}
            <th>Assigned to</th>
            <th>Created</th>
          </tr>
        </thead>
        <tbody>
          {safeTickets.map((t, index) => {
            const ticketId = t.ticket_id ?? t.id ?? index;
            return (
              <tr key={ticketId} style={getPriorityRowStyle(t.priority)}>
                <td className="muted">
                  <Link to={`/ticket?id=${encodeURIComponent(ticketId)}`}>#{ticketId}</Link>
                </td>
                <td>
                  <Link to={`/ticket?id=${encodeURIComponent(ticketId)}`}>
                    {t.title || t.subject}
                  </Link>
                </td>
                <td>{t.category || t.category_name || '-'}</td>
                <td>
                  <span className={getPriorityPillClass(t.priority)}>
                    {t.priority || '-'}
                  </span>
                </td>
                <td>
                  <span className={getStatusPillClass(t.status)}>
                    {t.status || '-'}
                  </span>
                </td>
                {showCreator && <td>{t.created_by || t.requester_name || '-'}</td>}
                <td>{t.assigned_to || 'Unassigned'}</td>
                <td className="muted">
                  {t.created ? new Date(t.created).toLocaleDateString() : '-'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
