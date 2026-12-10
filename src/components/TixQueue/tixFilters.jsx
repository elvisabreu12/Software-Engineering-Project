import React, { useState, useEffect, useRef } from 'react';
import { api } from '../../utils/api';

export default function newtixForm({ onTicketCreated }) {
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [description, setDescription] = useState('');

  const [categories, setCategories] = useState([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null); // { text, kind: 'ok' | 'error' }

  const titleInputRef = useRef(null);

  useEffect(() => {
    if (titleInputRef.current) {
      titleInputRef.current.focus();
    }

    let isMounted = true;
    async function fetchCategories() {
      try {
        const cats = await api('/categories');
        if (isMounted) setCategories(cats || []);
      } catch (err) {
        if (isMounted) setMessage({ text: err.message, kind: 'error' });
      } finally {
        if (isMounted) setLoadingCats(false);
      }
    }

    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleReset = () => {
    setTitle('');
    setCategoryId('');
    setPriority('Medium');
    setDescription('');
    setMessage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setSubmitting(true);

    try {
      const created = await api('/tickets', {
        method: 'POST',
        body: JSON.stringify({
          title,
          ticket_desc: description || null,
          priority,
          category_id: Number(categoryId),
        }),
      });

      setTitle('');
      setCategoryId('');
      setPriority('Medium');
      setDescription('');

      setMessage({
        text: created.assigned_to
          ? `Ticket submitted and assigned to ${created.assigned_to} (skills: ${(
              created.matched_skills || []
            ).join(', ')}).`
          : 'Ticket submitted. It will be assigned by IT.',
        kind: 'ok',
      });

      if (onTicketCreated) onTicketCreated(created);
    } catch (err) {
      setMessage({ text: err.message || 'Failed to submit ticket.', kind: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ticket-grid" id="new-form">
      <div className="ticket-section">
        <h3>New Ticket</h3>
        <div className="section-sub">Describe the problem and we&apos;ll route it to IT</div>

        <form id="ticket-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="t-title">Title</label>
            <input
              ref={titleInputRef}
              id="t-title"
              type="text"
              maxLength={100}
              placeholder="Short summary of the problem"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="two">
            <div className="field">
              <label htmlFor="t-category">Category</label>
              <select
                id="t-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
              >
                <option value="">{loadingCats ? 'Loading...' : 'Select a category'}</option>
                {categories.map((c) => (
                  <option key={c.category_id} value={c.category_id}>
                    {c.category_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="t-priority">Priority</label>
              <select
                id="t-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="t-desc">Description</label>
            <textarea
              id="t-desc"
              placeholder="What happened? What have you tried?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {message && (
            <div id="form-msg" className={`msg ${message.kind}`}>
              {message.text}
            </div>
          )}

          <div className="actions">
            <button id="submit-btn" className="btn-msg" type="submit" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Ticket'}
            </button>
            <button id="clear-btn" className="btn-light" type="button" onClick={handleReset}>
              Clear
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}