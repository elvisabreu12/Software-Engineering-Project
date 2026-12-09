import React from 'react';

const CAPABILITIES = [
  {
    title: 'Ticket tracking',
    description: 'Create, search and follow tickets, with status and priority at a glance.',
  },
  {
    title: 'Conversations',
    description: 'Requesters and IT can talk on each ticket. Staff also keep private internal notes.',
  },
  {
    title: 'Roles and access',
    description: 'End Users, Agents and Administrators each see and do only what they need.',
  },
  {
    title: 'Skill-based assignment',
    description: 'Technicians list their skills, and tickets are matched to them automatically.',
  },
  {
    title: 'Helpdesk chatbot',
    description: 'An AI assistant answers questions using notes from tickets IT has already solved.',
  },
  {
    title: 'Personal settings',
    description: 'Edit your profile and password, and switch between light and dark mode.',
  },
];

export default function AboutCapabilities() {
  return (
    <div className="about-section">
      <div className="wrap">
        <h2>What it can do</h2>
        <div className="tiles">
          {CAPABILITIES.map((item) => (
            <div className="tile" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}