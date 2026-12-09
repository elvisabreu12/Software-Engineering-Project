import React from 'react';

const FEATURES = [
  {
    title: 'Quick ticket creation',
    description: 'Describe the problem, pick a category and priority, and send it to IT in seconds.',
    icon: (
      <svg viewBox="0 0 24 24">
        <path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3z" />
        <path d="M13 6v12" strokeDasharray="2 3" />
      </svg>
    ),
  },
  {
    title: 'Track every status',
    description: 'See each ticket move from Open to In Progress to Resolved, with a full history.',
    icon: (
      <svg viewBox="0 0 24 24">
        <path d="M9 6h11M9 12h11M9 18h11" />
        <path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2" />
      </svg>
    ),
  },
  {
    title: 'Comments and notes',
    description: 'Requesters and IT talk on the ticket. Agents also keep internal notes that users never see.',
    icon: (
      <svg viewBox="0 0 24 24">
        <path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-5.4A8 8 0 1 1 21 12z" />
      </svg>
    ),
  },
  {
    title: 'Role-based access',
    description: 'End users, agents and administrators each see only what they need.',
    icon: (
      <svg viewBox="0 0 24 24">
        <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
      </svg>
    ),
  },
  {
    title: 'Admin overview',
    description: 'Administrators can review all tickets, manage the user list, and check login attempts.',
    icon: (
      <svg viewBox="0 0 24 24">
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6" />
        <circle cx="17" cy="9" r="2.5" />
        <path d="M17 14c2.5 0 4.5 1.8 4.5 4.5" />
      </svg>
    ),
  },
  {
    title: 'Helpful assistant',
    description: 'Ask a question and get answers based on past solved tickets, with links to the source tickets.',
    icon: (
      <svg viewBox="0 0 24 24">
        <path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
      </svg>
    ),
  },
  {
    title: 'Skill-based assignment',
    description: 'Technicians list their skills and levels, and new tickets are matched to the best fit automatically.',
    icon: (
      <svg viewBox="0 0 24 24">
        <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />
      </svg>
    ),
  },
  {
    title: 'Similar ticket suggestions',
    description: 'While you type a new ticket, solved tickets that look alike appear beside the form.',
    icon: (
      <svg viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="6.5" />
        <path d="M20 20l-4.2-4.2" />
      </svg>
    ),
  },
  {
    title: 'Personal settings',
    description: 'Edit your profile and password, and switch between light and dark mode.',
    icon: (
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
      </svg>
    ),
  },
];

export default function FeaturesSection() {
  return (
    <section id="features">
      <div className="wrap">
        <div className="sec-head">
          <h2>Everything a help desk needs</h2>
          <p>
            Simple for the people asking for help, and clear for the people
            fixing things.
          </p>
        </div>
        <div className="features">
          {FEATURES.map((feat) => (
            <div className="feature" key={feat.title}>
              <div className="ico">{feat.icon}</div>
              <h3>{feat.title}</h3>
              <p>{feat.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}