import React from 'react';

export default function StatCardGrid({ stats }) {
  const cards = [
    { label: 'Total Tickets', value: stats?.total ?? '-', href: '/tickets?view=all', id: 'stat-total' },
    { label: 'Open Tickets', value: stats?.open ?? '-', href: '/tickets?view=open', id: 'stat-open' },
    { label: 'In Progress', value: stats?.progress ?? '-', href: '/tickets?view=progress', id: 'stat-progress' },
    { label: 'Completed Tickets', value: stats?.done ?? '-', href: '/tickets?view=done', id: 'stat-done' },
  ];

  return (
    <div className="cards">
      {cards.map((card) => (
        <a key={card.id} className="card" href={card.href}>
          <h3>{card.label}</h3>
          <p id={card.id}>{card.value}</p>
        </a>
      ))}
    </div>
  );
}