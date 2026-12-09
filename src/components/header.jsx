import React from 'react';
import { Link } from 'react-router-dom';

export default function Header({ title = 'Dashboard Overview',
  actionLabel = '+ New Ticket',
  actionHref = '/tickets?view=new',
 }) {
  return (
    <header>
      <div className="header-title">{title}</div>

      {actionLabel && (
        <Link className="btn-msg" to={actionHref}>
          {actionLabel}
        </Link>)}
    </header>
  );
}
