import React, { useState } from 'react';

export default function PasswordSettingsCard({ api }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (newPassword !== confirmPassword) {
      setMessage({ text: 'The new passwords do not match.', kind: 'error' });
      return;
    }

    setSubmitting(true);
    try {
      await api('/profile/password', {
        method: 'POST',
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setMessage({ text: 'Password updated.', kind: 'ok' });
    } catch (err) {
      setMessage({ text: err.message || 'Failed to update password.', kind: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ticket-section">
      <h3>Password</h3>
      <div className="section-sub">Use at least 8 characters.</div>
      <form id="pw-form" className="pw-box" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="pw-cur">Current password</label>
          <input
            id="pw-cur"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="pw-new">New password</label>
          <input
            id="pw-new"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="pw-conf">Confirm new password</label>
          <input
            id="pw-conf"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>

        {message && (
          <div id="pw-msg" className={`msg ${message.kind}`}>
            {message.text}
          </div>
        )}

        <button className="btn-msg" type="submit" disabled={submitting}>
          {submitting ? 'Updating...' : 'Update password'}
        </button>
      </form>
    </div>
  );
}