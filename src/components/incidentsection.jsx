import React from 'react';

export default function incidentsection({ incidents, loading, error }) {
  return (
    <div className="ticket-section" id="incident-section">
      <div className="section-head">
        <div>
          <h3>Possible incidents</h3>
          <div className="section-sub">
            Open tickets from the last 24 hours that look like one shared problem
          </div>
        </div>
      </div>

      <div id="incidents">
        {loading && <div className="empty">Loading...</div>}
        {error && <div className="msg error">{error}</div>}
        {!loading && !error && incidents.length === 0 && (
          <div className="empty">No active incidents detected.</div>
        )}
        {!loading && !error && incidents.length > 0 && (
          <div className="incident-list">
            {incidents.map((inc, idx) => (
              <div key={inc.id || idx} className="incident-item">
                <strong>{inc.title || inc.category || 'Shared Issue'}</strong>
                <span> ({inc.count || inc.tickets?.length || 0} tickets)</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}