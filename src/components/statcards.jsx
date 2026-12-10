import React from 'react';

export default function statcards({ stats, loading }) {
  return (
    <div className="cards">
      <a className="card" href="/tickets?view=all">
        <h3>Total Tickets</h3>
        <p id="stat-total">{loading ? '-' : stats.total}</p>
      </a>
      <a className="card" href="/tickets?view=pending">
        <h3>Pending Tickets</h3>
        <p id="stat-pending">{loading ? '-' : stats.pending}</p>
      </a>
      <a className="card" href="/tickets?view=done">
        <h3>Completed Tickets</h3>
        <p id="stat-done">{loading ? '-' : stats.done}</p>
      </a>
    </div>
  );
}