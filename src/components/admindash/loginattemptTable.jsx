import React from 'react';

function formatTimeAgo(isoString) {
  if (!isoString) return '-';
  const diffSec = Math.max(1, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

export default function loginattemptsTable({ attempts, timeAgo = formatTimeAgo }) {
  if (!attempts || attempts.length === 0) {
    return <div className="empty">No login attempts yet.</div>;
  }

  return (
    <div className="table-wrap">
      <table className="tbl">
        <thead>
          <tr>
            <th>When</th>
            <th>Email</th>
            <th>Result</th>
            <th>IP address</th>
          </tr>
        </thead>
        <tbody>
          {attempts.map((a, idx) => (
            <tr key={a.attempt_id || `${a.user_email}-${a.attempted_at}-${idx}`}>
              <td className="muted">{timeAgo(a.attempted_at)}</td>
              <td>{a.user_email}</td>
              <td>
                {a.is_success ? (
                  <span className="pill pill-ok">Success</span>
                ) : (
                  <span className="pill pill-fail">Failed</span>
                )}
              </td>
              <td>{a.ip_address || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}