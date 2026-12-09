import React from 'react';

export default function dashboardusersTable({ users }) {
  if (!users || users.length === 0) {
    return <div className="empty">No users.</div>;
  }

  return (
    <div className="table-wrap">
      <table className="tbl">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Team</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.user_id}>
              <td className="muted">#{u.user_id}</td>
              <td>{u.user_name}</td>
              <td>{u.user_email}</td>
              <td>{u.role}</td>
              <td>{u.user_team || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
