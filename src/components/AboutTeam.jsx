import React from 'react';

const TEAM = [
  { initials: 'AG', name: 'Andrew Greaves' },
  { initials: 'NT', name: 'Nathan Tavares' },
  { initials: 'EA', name: 'Elvis Abreu Beato' },
  { initials: 'VM', name: 'Victoria Milian Morales' },
];

export default function AboutTeam() {
  return (
    <div className="about-section">
      <div className="wrap">
        <h2>The team</h2>
        <p>WHT_RBT is a capstone project, designed and built by:</p>
        <div className="team">
          {TEAM.map((member) => (
            <div className="member" key={member.name}>
              <div className="avatar">{member.initials}</div>
              <strong>{member.name}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}