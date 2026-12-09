import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../../utils/api';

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

export default function tixComments({ ticketId }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState('');

  const refreshComments = useCallback(async () => {
    try {
      const list = await api(`/tickets/${encodeURIComponent(ticketId)}/comments`);
      if (!Array.isArray(list)) {
        throw new Error('Backend did not return a list of comments.');
      }
      setComments(list);
      setLoadError('');
    } catch (err) {
      setLoadError(err.message || 'Failed to load comments.');
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    refreshComments();
  }, [refreshComments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    setFormError('');
    setSending(true);
    try {
      await api(`/tickets/${encodeURIComponent(ticketId)}/comments`, {
        method: 'POST',
        body: JSON.stringify({ comment_desc: trimmed }),
      });
      setText('');
      await refreshComments();
    } catch (err) {
      setFormError(err.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="ticket-section">
      <h3>Comments</h3>
      <div className="section-sub">Messages between the requester and IT.</div>

      <div id="comments">
        {loading ? (
          <div className="empty">Loading...</div>
        ) : loadError ? (
          <div className="msg error">{loadError}</div>
        ) : comments.length === 0 ? (
          <div className="empty">No messages yet.</div>
        ) : (
          comments.map((c, idx) => {
            const isStaffMsg = c.role && c.role !== 'End User';
            return (
              <div
                key={c.comment_id || idx}
                className="note"
                style={
                  isStaffMsg
                    ? {
                        background: 'var(--accent-soft)',
                        paddingLeft: '10px',
                        paddingRight: '10px',
                        borderRadius: '6px',
                      }
                    : undefined
                }
              >
                <div style={{ whiteSpace: 'pre-wrap' }}>{c.comment_desc}</div>
                <small>
                  {c.user || 'Unknown'} ({c.role || '-'}) · {formatTimeAgo(c.date_created)}
                </small>
              </div>
            );
          })
        )}
      </div>

      <form id="comment-form" style={{ marginTop: '16px' }} onSubmit={handleSubmit}>
        <div className="field">
          <textarea
            id="comment-text"
            placeholder="Write a message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>

        {formError && (
          <div id="comment-msg" className="msg error">
            {formError}
          </div>
        )}

        <button className="btn-msg" type="submit" disabled={sending}>
          {sending ? 'Sending...' : 'Send message'}
        </button>
      </form>
    </div>
  );
}