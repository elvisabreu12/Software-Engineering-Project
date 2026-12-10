import React from 'react';

export default function incidentBanner({ incidents = [], dismissedKey, onViewIncidents }) {
  if (!incidents.length) return null;

  const currentKey = `${incidents.length}|${incidents[0]?.reason || ''}`;
  if (dismissedKey === currentKey) return null;

  return (
    <div className="incident-banner" id="incident-banner">
      <span id="incident-banner-text">
        {incidents.length} possible incident{incidents.length === 1 ? '' : 's'} detected:{' '}
        {incidents[0].reason}
        {incidents.length > 1 ? ' (and more)' : ''}
      </span>
      <button
        type="button"
        className="tab"
        id="incident-banner-btn"
        onClick={onViewIncidents}
      >
        Incidents <span className="tv-badge" id="incident-count">{incidents.length}</span>
      </button>
    </div>
  );
}
