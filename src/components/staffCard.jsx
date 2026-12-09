import React from 'react';

const LEVEL_WIDTH = {
  Beginner: 33,
  Intermediate: 66,
  Expert: 100,
};

const getInitials = (name) => {
  return (name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
};

export default function staffCard({ person }) {
  const skills = person.skills || [];

  return (
    <div className="person-card">
      <div className="person-top">
        <div className="avatar">{getInitials(person.user_name)}</div>
        <div>
          <h3>
            {person.user_name}
            <span className="role-pill">{person.role}</span>
          </h3>
          <small>
            {person.user_email}
            {person.user_team ? ` · ${person.user_team}` : ''}
          </small>
        </div>
      </div>

      <div>
        {skills.length > 0 ? (
          skills.map((s, idx) => (
            <div className="skill-bar" key={`${s.skill}-${idx}`}>
              <div className="row">
                <span>{s.skill}</span>
                <span>{s.level}</span>
              </div>
              <div className="track">
                <div
                  className="fill"
                  style={{ width: `${LEVEL_WIDTH[s.level] || 33}%` }}
                />
              </div>
            </div>
          ))
        ) : (
          <div className="section-sub" style={{ margin: 0 }}>
            No skills listed.
          </div>
        )}
      </div>

      <a className="btn-light" href={`/profile?id=${encodeURIComponent(person.user_id)}`}>
        View / edit skills
      </a>
    </div>
  );
}
