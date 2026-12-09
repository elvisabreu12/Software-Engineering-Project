import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Sidebar from '../components/sidebar';
import { api as defaultApi } from '../utils/api';

import '../styles/theme.css';
import '../styles/dash.css';
import '../styles/dark.css';

function formatTimeAgo(dateStr) {
  if (!dateStr) return '-';
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (Number.isNaN(diff) || diff < 0) return dateStr;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function getStatusPillClass(status = '') {
  const s = status.toLowerCase();
  if (s === 'open') return 'pill pill-open';
  if (s === 'in progress' || s === 'progress') return 'pill pill-progress';
  if (s === 'resolved' || s === 'closed' || s === 'done') return 'pill pill-done';
  return 'pill';
}

function getPriorityPillClass(priority = '') {
  const p = priority.toLowerCase();
  if (p === 'high') return 'pill pill-high';
  if (p === 'medium') return 'pill pill-medium';
  if (p === 'low') return 'pill pill-low';
  return 'pill';
}

export default function TicketDetailPage({ currentUser, api = defaultApi, onLogout }) {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');

  const [user, setUser] = useState(currentUser || null);
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  
  const [statusMsg, setStatusMsg] = useState({ text: '', kind: '' });
  const [agents, setAgents] = useState([]);
  const [suggestion, setSuggestion] = useState(null);
  const [loadingSuggestion, setLoadingSuggestion] = useState(false);
  const [assignMsg, setAssignMsg] = useState({ text: '', kind: '' });

  
  const [comments, setComments] = useState([]);
  const [commentsError, setCommentsError] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentMsg, setCommentMsg] = useState({ text: '', kind: '' });
  const [submittingComment, setSubmittingComment] = useState(false);

  
  const [notes, setNotes] = useState([]);
  const [notesError, setNotesError] = useState('');
  const [noteText, setNoteText] = useState('');
  const [noteMsg, setNoteMsg] = useState({ text: '', kind: '' });
  const [submittingNote, setSubmittingNote] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteText, setEditingNoteText] = useState('');

  useEffect(() => {
    if (currentUser) setUser(currentUser);
  }, [currentUser]);

  const accessLevel = user?.access_level ?? user?.role_id ?? 1;
  const isStaff = accessLevel >= 2;
  const isAdmin = accessLevel >= 3;

  const refreshComments = useCallback(async () => {
    if (!id) return;
    try {
      const raw = await api(`/tickets/${encodeURIComponent(id)}/comments`);
      setComments(Array.isArray(raw) ? raw : raw?.comments || []);
      setCommentsError('');
    } catch (err) {
      setCommentsError(err.message || 'Failed to load comments.');
    }
  }, [id, api]);

  const refreshNotes = useCallback(async () => {
    if (!id) return;
    try {
      const raw = await api(`/tickets/${encodeURIComponent(id)}/internal-comments`);
      setNotes(Array.isArray(raw) ? raw : raw?.notes || raw?.comments || []);
      setNotesError('');
    } catch (err) {
      setNotesError(err.message || 'Failed to load internal notes.');
    }
  }, [id, api]);

  const loadSuggestion = useCallback(async () => {
    if (!id) return;
    setLoadingSuggestion(true);
    try {
      const sug = await api(`/tickets/${encodeURIComponent(id)}/suggested-assignee`);
      setSuggestion(sug || null);
    } catch {
      setSuggestion(null);
    } finally {
      setLoadingSuggestion(false);
    }
  }, [id, api]);

  // Initial page load
  useEffect(() => {
    let isMounted = true;

    async function init() {
      if (!id) {
        setPageError('No ticket selected.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const activeUser = currentUser || (await api('/me'));
        if (!isMounted) return;
        setUser(activeUser);

        const t = await api(`/tickets/${encodeURIComponent(id)}`);
        if (!isMounted) return;
        setTicket(t);
        setPageError('');

        const staffUser = (activeUser?.access_level ?? activeUser?.role_id ?? 1) >= 2;
        const adminUser = (activeUser?.access_level ?? activeUser?.role_id ?? 1) >= 3;

        await refreshComments();

        if (staffUser) {
          await refreshNotes();
          await loadSuggestion();
        }

        if (adminUser) {
          try {
            const allUsers = await api('/users');
            const list = Array.isArray(allUsers) ? allUsers : allUsers?.users || [];
            if (isMounted) {
              setAgents(list.filter((u) => u.role !== 'End User'));
            }
          } catch {
            // Ignore users fetch error
          }
        }
      } catch (err) {
        if (isMounted) setPageError(err.message || 'Failed to load ticket.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    init();
    return () => {
      isMounted = false;
    };
  }, [id, currentUser, api, refreshComments, refreshNotes, loadSuggestion]);

  const handleStatusChange = async (newStatus) => {
    setStatusMsg({ text: '', kind: '' });
    try {
      const res = await api(`/tickets/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      setTicket((prev) => ({ ...prev, status: res?.status || newStatus }));
      setStatusMsg({ text: 'Status updated.', kind: 'ok' });
    } catch (err) {
      setStatusMsg({ text: err.message || 'Failed to update status.', kind: 'error' });
    }
  };

  const handleAssign = async (userId) => {
    setAssignMsg({ text: '', kind: '' });
    try {
      await api(`/tickets/${encodeURIComponent(id)}/assign`, {
        method: 'PATCH',
        body: JSON.stringify({ user_id: userId }),
      });
      const updated = await api(`/tickets/${encodeURIComponent(id)}`);
      setTicket(updated);
      setAssignMsg({ text: 'Assignment updated.', kind: 'ok' });
      await loadSuggestion();
    } catch (err) {
      setAssignMsg({ text: err.message || 'Failed to update assignment.', kind: 'error' });
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    const text = commentText.trim();
    if (!text) return;

    setCommentMsg({ text: '', kind: '' });
    setSubmittingComment(true);
    try {
      await api(`/tickets/${encodeURIComponent(id)}/comments`, {
        method: 'POST',
        body: JSON.stringify({ comment_desc: text }),
      });
      setCommentText('');
      await refreshComments();
    } catch (err) {
      setCommentMsg({ text: err.message || 'Failed to send message.', kind: 'error' });
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleNoteSubmit = async (e) => {
    e.preventDefault();
    const text = noteText.trim();
    if (!text) return;

    setNoteMsg({ text: '', kind: '' });
    setSubmittingNote(true);
    try {
      await api(`/tickets/${encodeURIComponent(id)}/internal-comments`, {
        method: 'POST',
        body: JSON.stringify({ comment_desc: text }),
      });
      setNoteText('');
      await refreshNotes();
    } catch (err) {
      setNoteMsg({ text: err.message || 'Failed to add internal note.', kind: 'error' });
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleSaveEditedNote = async (noteId) => {
    const text = editingNoteText.trim();
    if (!text) return;
    try {
      await api(`/tickets/${encodeURIComponent(id)}/internal-comments/${encodeURIComponent(noteId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ internal_comment_desc: text }),
      });
      setEditingNoteId(null);
      setEditingNoteText('');
      await refreshNotes();
    } catch (err) {
      setNoteMsg({ text: err.message || 'Failed to edit note.', kind: 'error' });
    }
  };

  return (
    <div className="app-shell">
      <Sidebar currentUser={user} user={user} activePage="tickets" onLogout={onLogout} />

      <div className="main-container">
        <header>
          <div className="header-title">
            {ticket ? `Ticket #${ticket.ticket_id ?? id}` : 'Ticket'}
          </div>
          <Link className="btn-light" to="/tickets" style={{ textDecoration: 'none' }}>
            Back to tickets
          </Link>
        </header>

        <div className="content">
          {loading && <div className="empty">Loading...</div>}
          {!loading && pageError && <div className="msg error">{pageError}</div>}

          {!loading && !pageError && ticket && (
            <>
              {/* Ticket Details & Staff Controls */}
              <div className="ticket-section">
                <h3>{ticket.title || ticket.subject}</h3>

                <div
                  className="detail-grid"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                    gap: '14px',
                    margin: '16px 0',
                  }}
                >
                  <div>
                    <small className="muted" style={{ display: 'block' }}>Status</small>
                    <span className={getStatusPillClass(ticket.status)}>{ticket.status}</span>
                  </div>
                  <div>
                    <small className="muted" style={{ display: 'block' }}>Priority</small>
                    <span className={getPriorityPillClass(ticket.priority)}>
                      {ticket.priority || '-'}
                    </span>
                  </div>
                  <div>
                    <small className="muted" style={{ display: 'block' }}>Category</small>
                    <span>{ticket.category || ticket.category_name || '-'}</span>
                  </div>
                  <div>
                    <small className="muted" style={{ display: 'block' }}>Created by</small>
                    <span>{ticket.created_by || '-'}</span>
                  </div>
                  <div>
                    <small className="muted" style={{ display: 'block' }}>Assigned to</small>
                    <span>{ticket.assigned_to || 'Unassigned'}</span>
                  </div>
                  <div>
                    <small className="muted" style={{ display: 'block' }}>Created</small>
                    <span>{formatTimeAgo(ticket.created)}</span>
                  </div>
                  <div>
                    <small className="muted" style={{ display: 'block' }}>Last updated</small>
                    <span>{formatTimeAgo(ticket.updated)}</span>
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
                        {['Open', 'In Progress', 'Resolved', 'Closed'].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    {statusMsg.text && (
                      <div className={`msg ${statusMsg.kind}`}>{statusMsg.text}</div>
                    )}

                    <div className="assign-box" style={{ marginTop: '18px' }}>
                      <h4>Assignment</h4>

                      <div className="field">
                        <label>Suggested assignee</label>
                        <div className="suggestion">
                          {loadingSuggestion ? (
                            'Checking skills...'
                          ) : !suggestion ? (
                            'No agent has a matching skill yet.'
                          ) : (
                            <>
                              <strong>{suggestion.user_name}</strong>
                              <br />
                              <small>
                                Matches: {(suggestion.matched_skills || []).join(', ')} &middot;{' '}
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
                                (isAdmin || suggestion.user_id === user?.user_id) && (
                                  <>
                                    <br />
                                    <button
                                      type="button"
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
                        <div className="field" style={{ maxWidth: '300px' }}>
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
                            className="btn-light"
                            onClick={() =>
                              handleAssign(
                                ticket.assigned_to_id === user?.user_id ? null : user?.user_id
                              )
                            }
                          >
                            {ticket.assigned_to_id === user?.user_id
                              ? 'Unassign me'
                              : 'Assign to me'}
                          </button>
                        </div>
                      )}

                      {assignMsg.text && (
                        <div className={`msg ${assignMsg.kind}`}>{assignMsg.text}</div>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Public Conversation */}
              <div className="ticket-section">
                <h3>Comments</h3>
                <div className="section-sub">Messages between the requester and IT.</div>

                {commentsError && <div className="msg error">{commentsError}</div>}
                {!commentsError && comments.length === 0 && (
                  <div className="empty">No messages yet.</div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {comments.map((c, idx) => {
                    const fromStaff = c.role && c.role !== 'End User';
                    return (
                      <div
                        key={c.comment_id ?? idx}
                        className="note"
                        style={
                          fromStaff
                            ? {
                                background: 'var(--accent-soft)',
                                padding: '10px',
                                borderRadius: '6px',
                              }
                            : { padding: '8px 0' }
                        }
                      >
                        <div style={{ whiteSpace: 'pre-wrap' }}>{c.comment_desc}</div>
                        <small className="muted">
                          {c.user || 'Unknown'} ({c.role || '-'}) &middot;{' '}
                          {formatTimeAgo(c.date_created)}
                        </small>
                      </div>
                    );
                  })}
                </div>
                                <form onSubmit={handleCommentSubmit} style={{ marginTop: '16px' }}>
                  <div className="field">
                    <textarea
                      placeholder="Write a message..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                    />
                  </div>
                  {commentMsg.text && (
                    <div className={`msg ${commentMsg.kind}`}>{commentMsg.text}</div>
                  )}
                  <button className="btn-msg" type="submit" disabled={submittingComment}>
                    {submittingComment ? 'Sending...' : 'Send message'}
                  </button>
                </form>
              </div>

                
              {/* Staff Internal Notes */}
              {isStaff && (
                <div className="ticket-section">
                  <h3>Internal notes</h3>
                  <div className="section-sub">
                    Only agents and admins see these. Write what fixed the problem so the chatbot
                    can learn from it.
                  </div>

                  {notesError && <div className="msg error">{notesError}</div>}
                  {!notesError && notes.length === 0 && (
                    <div className="empty">No internal notes yet.</div>
                  )}

                  <div>
                    {notes.map((n, idx) => {
                      const noteId = n.internal_comment_id ?? idx;
                      const canEdit = n.user_id === user?.user_id || isAdmin;
                      const isEditing = editingNoteId === noteId;

                      return (
                        <div key={noteId} className="note-staff" style={{ marginBottom: '12px' }}>
                          {isEditing ? (
                            <div>
                              <textarea
                                className="note-input"
                                rows={3}
                                style={{ width: '100%', marginBottom: '6px' }}
                                value={editingNoteText}
                                onChange={(e) => setEditingNoteText(e.target.value)}
                              />
                              <div className="actions">
                                <button
                                  type="button"
                                  className="btn-msg"
                                  onClick={() => handleSaveEditedNote(noteId)}
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  className="btn-light"
                                  onClick={() => setEditingNoteId(null)}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="note-text" style={{ whiteSpace: 'pre-wrap' }}>
                                {n.internal_comment_desc}
                              </div>
                              <small className="muted">
                                {n.user || 'Unknown'} ({n.role || '-'}) &middot;{' '}
                                {formatTimeAgo(n.date_created)}
                              </small>
                              {canEdit && (
                                <button
                                  type="button"
                                  className="btn-light"
                                  style={{
                                    padding: '2px 10px',
                                    fontSize: '12px',
                                    marginLeft: '8px',
                                  }}
                                  onClick={() => {
                                    setEditingNoteId(noteId);
                                    setEditingNoteText(n.internal_comment_desc || '');
                                  }}
                                >
                                  Edit
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <form onSubmit={handleNoteSubmit} style={{ marginTop: '16px' }}>
                    <div className="field">
                      <textarea
                        placeholder="Internal note (not visible to the requester)..."
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                      />
                    </div>
                    {noteMsg.text && (
                      <div className={`msg ${noteMsg.kind}`}>{noteMsg.text}</div>
                    )}
                    <button className="btn-msg" type="submit" disabled={submittingNote}>
                      {submittingNote ? 'Saving...' : 'Add internal note'}
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}