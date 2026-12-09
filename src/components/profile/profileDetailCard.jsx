import React, { useState, useEffect } from 'react';

const getInitials = (name) => {
  return (name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
};

export default function profileDetailsCard({ profile, isOwn, api, onProfileUpdated }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.user_name || '');
      setEmail(profile.user_email || '');
    }
  }, [profile]);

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
      <div style={{ display: 'flex', alignItems: 'center', gap: '18px', marginBottom: '20px' }}>
        <div className="avatar lg">{getInitials(profile.user_name)}</div>
        <div>
          <h3>{profile.user_name}</h3>
          <div className="section-sub" style={{ margin: 0 }}>
            {profile.role}
          </div>
        </div>
      </div>

      {isOwn ? (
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
            <input id="p-role" type="text" value={profile.role || ''} readOnly />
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
      ) : (
        <div className="detail-grid">
          <div>
            <small>Email</small>
            {profile.user_email}
          </div>
          <div>
            <small>Role</small>
            {profile.role}
          </div>
        </div>
      )}
    </div>
  );
}
