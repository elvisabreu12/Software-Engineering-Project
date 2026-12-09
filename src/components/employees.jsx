import React from 'react';

const getInitials = (name) => {
  return (name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
};

export default function employees({ users, loading, error, emptyMessage = 'No employees found.' }) {
  if (loading) {
    return <div className="empty">Loading...</div>;
  }

  if (error) {
    return <div className="msg error">{error}</div>;
  }

  if (!users || users.length === 0) {
    return <div className="empty">{emptyMessage}</div>;
  }

  return (
    <div className="table-wrap">
      <table className="tbl">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Team</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.user_id}>
              <td className="muted">#{user.user_id}</td>
              <td>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span
                    className="avatar"
                    style={{ width: '32px', height: '32px', fontSize: '12px' }}
                  >
                    {getInitials(user.user_name)}
                  </span>
                  {user.user_name}
                </div>
              </td>
              <td>{user.user_email}</td>
              <td>{user.user_team || '-'}</td>
              <td>{user.role}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}