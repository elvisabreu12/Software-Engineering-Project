import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../../utils/api';

const STATUS_OPTIONS = ['Open', 'In Progress', 'Resolved', 'Closed'];

function formatTimeAgo(iso) {
  if (!iso) return '-';
  const diffSec = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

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



export default function ticketDetails({ ticket, currentUser, onTicketUpdated }) {
  const [statusMsg, setStatusMsg] = useState(null);
  const [assignMsg, setAssignMsg] = useState(null);
  const [agents, setAgents] = useState([]);
  const [suggestion, setSuggestion] = useState(undefined); 
  const isStaff = (currentUser?.access_level ?? currentUser?.role_id ?? 1) >= 2;
  const isAdmin = (currentUser?.access_level ?? currentUser?.role_id ?? 1) >= 3;

  // Load suggested assignee (staff only)
  const fetchSuggestion = useCallback(async () => {
    if (!isStaff || !ticket?.ticket_id) return;
    try {
      const sug = await api(
        `/tickets/${encodeURIComponent(ticket.ticket_id)}/suggested-assignee`
      );
      setSuggestion(sug || null);
    } catch {
      setSuggestion(null);
    }
  }, [isStaff, ticket?.ticket_id]);

  useEffect(() => {
    fetchSuggestion();
  }, [fetchSuggestion, ticket?.assigned_to_id]);

  // Load agent list for Admin dropdown
  useEffect(() => {
    let isMounted = true;
    if (!isAdmin) return;

    async function loadAgents() {
      try {
        const users = await api('/users');
        if (isMounted) {
          setAgents((users || []).filter((u) => u.role !== 'End User'));
        }
      } catch {
        // Ignore dropdown load failure
      }
    }

    loadAgents();
    return () => {
      isMounted = false;
    };
  }, [isAdmin]);

  const handleStatusChange = async (newStatus) => {
    setStatusMsg(null);
    try {
      const res = await api(`/tickets/${encodeURIComponent(ticket.ticket_id)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      setStatusMsg({ text: 'Status updated.', kind: 'ok' });
      if (onTicketUpdated) {
        onTicketUpdated({ ...ticket, status: res.status || newStatus });
      }
    } catch (err) {
      setStatusMsg({ text: err.message || 'Failed to update status.', kind: 'error' });
    }
  };

  const handleAssign = async (userId) => {
    setAssignMsg(null);
    try {
      await api(`/tickets/${encodeURIComponent(ticket.ticket_id)}/assign`, {
        method: 'PATCH',
        body: JSON.stringify({ user_id: userId }),
      });
      const refreshed = await api(`/tickets/${encodeURIComponent(ticket.ticket_id)}`);
      setAssignMsg({ text: 'Assignment updated.', kind: 'ok' });
      if (onTicketUpdated) {
        onTicketUpdated(refreshed);
      }
    } catch (err) {
      setAssignMsg({ text: err.message || 'Failed to update assignment.', kind: 'error' });
    }
  };

  const statusClass = (ticket.status || '').toLowerCase().replace(/\s+/g, '-');
  const priorityClass = (ticket.priority || '').toLowerCase();

  return (
    <div className="ticket-section">
      <h3>{ticket.title}</h3>

      <div className="detail-grid">
        <div>
          <small>Status</small>
          <span id="status-pill">
            <span className={`pill pill-${statusClass}`}>{ticket.status}</span>
          </span>
        </div>
        <div>
          <small>Priority</small>
          <span className={`pill pill-${priorityClass}`}>{ticket.priority}</span>
        </div>
        <div>
          <small>Category</small>
          {ticket.category || '-'}
        </div>
        <div>
          <small>Created by</small>
          {ticket.created_by || '-'}
        </div>
        <div>
          <small>Assigned to</small>
          <span id="assignee">{ticket.assigned_to || 'Unassigned'}</span>
        </div>
        <div>
          <small>Created</small>
          {formatTimeAgo(ticket.created)}
        </div>
        <div>
          <small>Last updated</small>
          {formatTimeAgo(ticket.updated)}
        </div>
      </div>

      <div className="field">
        <label>Description</label>
        <div style={{ whiteSpace: 'pre-wrap', fontSize: '14px' }}>
          {ticket.description || 'No description.'}
        </div>
      </div>

      {isStaff && (
        <>
          <div className="field" style={{ maxWidth: '260px' }}>
            <label htmlFor="status">Change status</label>
            <select
              id="status"
              value={ticket.status || 'Open'}
              onChange={(e) => handleStatusChange(e.target.value)}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {statusMsg && (
            <div id="status-msg" className={`msg ${statusMsg.kind}`}>
              {statusMsg.text}
            </div>
          )}

          {/* Assignment Box */}
          <div className="assign-box">
            <h4>Assignment</h4>

            <div className="field">
              <label>Suggested assignee</label>
              <div id="suggestion" className="suggestion">
                {suggestion === undefined ? (
                  'Checking skills...'
                ) : !suggestion ? (
                  'No agent has a matching skill yet.'
                ) : (
                  <>
                    <strong>{suggestion.user_name}</strong>
                    <br />
                    <small>
                      Matches: {(suggestion.matched_skills || []).join(', ')} ·{' '}
                      {suggestion.open_tickets} open ticket
                      {suggestion.open_tickets === 1 ? '' : 's'}
                    </small>
                    {ticket.assigned_to_id === suggestion.user_id && (
                      <>
                        <br />
                        <small>Already assigned.</small>
                      </>
                    )}
                    {ticket.assigned_to_id !== suggestion.user_id &&
                      (isAdmin || suggestion.user_id === currentUser.user_id) && (
                        <>
                          <br />
                          <button
                            type="button"
                            id="assign-sug"
                            className="btn-light"
                            style={{ marginTop: '8px' }}
                            onClick={() => handleAssign(suggestion.user_id)}
                          >
                            Assign to {suggestion.user_name}
                          </button>
                        </>
                      )}
                  </>
                )}
              </div>
            </div>

            {isAdmin ? (
              <div className="field">
                <label htmlFor="assign">Assign to</label>
                <select
                  id="assign"
                  value={ticket.assigned_to_id || ''}
                  onChange={(e) =>
                    handleAssign(e.target.value ? Number(e.target.value) : null)
                  }
                >
                  <option value="">Unassigned</option>
                  {agents.map((a) => (
                    <option key={a.user_id} value={a.user_id}>
                      {a.user_name} ({a.role})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="field">
                <button
                  type="button"
                  id="assign-me"
                  className="btn-light"
                  onClick={() =>
                    handleAssign(
                      ticket.assigned_to_id === currentUser.user_id
                        ? null
                        : currentUser.user_id
                    )
                  }
                >
                  {ticket.assigned_to_id === currentUser.user_id
                    ? 'Unassign me'
                    : 'Assign to me'}
                </button>
              </div>
            )}

            {assignMsg && (
              <div id="assign-msg" className={`msg ${assignMsg.kind}`}>
                {assignMsg.text}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}