import React from 'react';

const STEPS = [
  {
    num: '1',
    title: 'Submit a ticket',
    description: 'Describe the problem, choose a category and priority, and send it to IT.',
  },
  {
    num: '2',
    title: 'It reaches the right technician',
    description: 'New tickets are matched to the agent whose skills fit the issue best.',
  },
  {
    num: '3',
    title: 'Follow it to the fix',
    description: 'Chat with IT on the ticket and watch its status move from Open to Resolved.',
  },
];

export default function AboutSteps() {
  return (
    <div className="about-section">
      <div className="wrap">
        <h2>How it works</h2>
        <div className="tiles">
          {STEPS.map((step) => (
            <div className="tile" key={step.num}>
              <div className="num">{step.num}</div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}