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

export default function internalNotes({ ticketId, currentUser }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // New note form state
  const [newNoteText, setNewNoteText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Inline edit state
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editDraft, setEditDraft] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const isAdmin = (currentUser?.access_level ?? currentUser?.role_id ?? 1) >= 3;

  const refreshNotes = useCallback(async () => {
    try {
      const list = await api(`/tickets/${encodeURIComponent(ticketId)}/internal-comments`);
      setNotes(list || []);
      setLoadError('');
    } catch (err) {
      setLoadError(err.message || 'Failed to load internal notes.');
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    refreshNotes();
  }, [refreshNotes]);

  const handleAddNote = async (e) => {
    e.preventDefault();
    const trimmed = newNoteText.trim();
    if (!trimmed) return;

    setFormError('');
    setSubmitting(true);
    try {
      await api(`/tickets/${encodeURIComponent(ticketId)}/internal-comments`, {
        method: 'POST',
        body: JSON.stringify({ comment_desc: trimmed }),
      });
      setNewNoteText('');
      await refreshNotes();
    } catch (err) {
      setFormError(err.message || 'Failed to add internal note.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (note) => {
    setEditingNoteId(note.internal_comment_id);
    setEditDraft(note.internal_comment_desc || '');
  };

  const handleSaveEdit = async (noteId) => {
    const trimmed = editDraft.trim();
    if (!trimmed) return;

    setSavingEdit(true);
    try {
      await api(
        `/tickets/${encodeURIComponent(ticketId)}/internal-comments/${encodeURIComponent(
          noteId
        )}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ internal_comment_desc: trimmed }),
        }
      );
      setEditingNoteId(null);
      setEditDraft('');
      await refreshNotes();
    } catch (err) {
      setFormError(err.message || 'Failed to update note.');
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="ticket-section">
      <h3>Internal notes</h3>
      <div className="section-sub">
        Only agents and admins see these. Write what fixed the problem so the chatbot can
        learn from it.
      </div>

      <div id="notes">
        {loading ? (
          <div className="empty">Loading...</div>
        ) : loadError ? (
          <div className="msg error">{loadError}</div>
        ) : notes.length === 0 ? (
          <div className="empty">No internal notes yet.</div>
        ) : (
          notes.map((n) => {
            const canEdit = n.user_id === currentUser?.user_id || isAdmin;
            const isEditing = editingNoteId === n.internal_comment_id;

            return (
              <div
                key={n.internal_comment_id}
                className="note-staff"
                style={{ marginBottom: '12px' }}
              >
                {isEditing ? (
                  <div className="field" style={{ marginBottom: '6px' }}>
                    <textarea
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      rows={3}
                    />
                    <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                      <button
                        type="button"
                        className="btn-msg"
                        style={{ padding: '4px 12px', fontSize: '12px' }}
                        disabled={savingEdit}
                        onClick={() => handleSaveEdit(n.internal_comment_id)}
                      >
                        {savingEdit ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        type="button"
                        className="btn-light"
                        style={{ padding: '4px 12px', fontSize: '12px' }}
                        onClick={() => setEditingNoteId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="note-text" style={{ whiteSpace: 'pre-wrap' }}>
                    {n.internal_comment_desc}
                  </div>
                )}

                <small>
                  {n.user || 'Unknown'} ({n.role || '-'}) · {formatTimeAgo(n.date_created)}
                </small>

                {canEdit && !isEditing && (
                  <>
                    {' '}
                    <button
                      type="button"
                      className="btn-light note-edit"
                      style={{ padding: '2px 10px', fontSize: '12px' }}
                      onClick={() => handleStartEdit(n)}
                    >
                      Edit
                    </button>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>

      <form id="note-form" style={{ marginTop: '16px' }} onSubmit={handleAddNote}>
        <div className="field">
          <textarea
            id="note-text"
            placeholder="Internal note (not visible to the requester)..."
            value={newNoteText}
            onChange={(e) => setNewNoteText(e.target.value)}
          />
        </div>

        {formError && (
          <div id="note-msg" className="msg error">
            {formError}
          </div>
        )}

        <button className="btn-msg" type="submit" disabled={submitting}>
          {submitting ? 'Adding...' : 'Add internal note'}
        </button>
      </form>
    </div>
  );
}
