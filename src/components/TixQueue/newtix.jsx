import React, { useState } from 'react';
import { api as defaultApi } from '../../utils/api';

function getPrioritySelectStyle(priority) {
  if (priority === 'High') {
    return {
      backgroundColor: '#FDECEA',
      color: '#B3261E',
      borderColor: '#B3261E',
      fontWeight: 600,
    };
  }
  if (priority === 'Medium') {
    return {
      backgroundColor: '#FFF1DC',
      color: '#9A5B00',
      borderColor: '#9A5B00',
      fontWeight: 600,
    };
  }
  if (priority === 'Low') {
    return {
      backgroundColor: '#E4F4E8',
      color: '#1E7A3C',
      borderColor: '#1E7A3C',
      fontWeight: 600,
    };
  }
  return {};
}

export default function NewTicketForm({ api = defaultApi, onTicketCreated }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Hardware');
  const [priority, setPriority] = useState('Medium');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ text: '', kind: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    setMsg({ text: '', kind: '' });

    try {
      await api('/tickets', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          subject: title.trim(),
          category,
          category_name: category,
          type: category,
          priority,
          description: description.trim(),
        }),
      });

      setTitle('');
      setDescription('');
      setMsg({ text: 'Ticket submitted successfully!', kind: 'ok' });

      if (onTicketCreated) {
        await onTicketCreated();
      }
    } catch (err) {
      setMsg({ text: err.message || 'Failed to create ticket.', kind: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ticket-section">
      <h3>Create a New Ticket</h3>
      <div className="section-sub">Describe your issue so IT can help you quickly.</div>

      {msg.text && <div className={`msg ${msg.kind}`}>{msg.text}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="ticket-title">Subject / Title</label>
          <input
            id="ticket-title"
            type="text"
            placeholder="e.g., Laptop screen flickering or VPN won't connect"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="two">
          <div className="field">
            <label htmlFor="ticket-category">Category / Type</label>
            <select
              id="ticket-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Hardware">Hardware</option>
              <option value="Software">Software</option>
              <option value="Network">Network</option>
              <option value="Account / Access">Account / Access</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="ticket-priority">Priority</label>
            <select
              id="ticket-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              style={getPrioritySelectStyle(priority)}
            >
              <option value="Low" style={{ backgroundColor: '#E4F4E8', color: '#1E7A3C' }}>
                Low
              </option>
              <option value="Medium" style={{ backgroundColor: '#FFF1DC', color: '#9A5B00' }}>
                Medium
              </option>
              <option value="High" style={{ backgroundColor: '#FDECEA', color: '#B3261E' }}>
                High
              </option>
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="ticket-desc">Description</label>
          <textarea
            id="ticket-desc"
            placeholder="Include any error messages or steps to reproduce..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        <div className="actions">
          <button type="submit" className="btn-msg" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Ticket'}
          </button>
        </div>
      </form>
    </div>
  );
}