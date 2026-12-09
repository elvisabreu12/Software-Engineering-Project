import React, { useState, useEffect } from 'react';

export default function profilesettingsCard({ initialProfile, api, onProfileUpdated }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [message, setMessage] = useState(null); // { text, kind: 'ok' | 'error' }
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialProfile) {
      setName(initialProfile.user_name || '');
      setEmail(initialProfile.user_email || '');
      setRole(initialProfile.role || '');
    }
  }, [initialProfile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setSaving(true);

    try {
      const updated = await api('/profile', {
        method: 'PATCH',
        body: JSON.stringify({ user_name: name, user_email: email }),
      });
      setMessage({ text: 'Profile saved.', kind: 'ok' });
      if (onProfileUpdated) {
        onProfileUpdated(updated);
      }
    } catch (err) {
      setMessage({ text: err.message || 'Failed to save profile.', kind: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ticket-section">
      <h3>Profile</h3>
      <div className="section-sub">Your name and email appear on tickets and comments.</div>
      <form id="profile-form" onSubmit={handleSubmit}>
        <div className="two">
          <div className="field">
            <label htmlFor="p-name">Name</label>
            <input
              id="p-name"
              type="text"
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="p-email">Email</label>
            <input
              id="p-email"
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="p-role">Role</label>
          <input id="p-role" type="text" value={role} readOnly />
        </div>

        {message && (
          <div id="profile-msg" className={`msg ${message.kind}`}>
            {message.text}
          </div>
        )}

        <button className="btn-msg" type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}