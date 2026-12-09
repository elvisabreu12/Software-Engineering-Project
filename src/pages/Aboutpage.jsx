import React from 'react';
import '../styles/theme.css';
import '../styles/homepage.css';
import Navbar from '../components/navbar';
import AboutSteps from '../components/AboutSteps';
import AboutCapabilities from '../components/Aboutcapabilities';
import AboutTeam from '../components/AboutTeam';
import Footer from '../components/Footer';

export default function AboutPage() {
  return (
    <>
      <Navbar activePage="about" />

      <div className="about-hero">
        <div className="wrap">
          <h1>About WHT_RBT</h1>
          <p>A helpdesk that gets IT problems to the right person, fast.</p>
        </div>
      </div>

      <div className="about-section">
        <div className="wrap">
          <h2>What it is</h2>
          <p>
            WHT_RBT is a helpdesk ticketing system. Employees report a problem as a ticket,
            IT staff pick it up, and everyone can follow the conversation until the issue is
            resolved. It keeps requests organised in one place instead of scattered across
            emails and messages, and it helps technicians find answers from problems that were
            already solved.
          </p>
        </div>
      </div>

      <AboutSteps />
      <AboutCapabilities />
      <AboutTeam />

      <div className="about-cta">
        <a className="btn" href="/login">Log in</a>
        <a className="btn ghost" href="/register">Create an account</a>
      </div>

      <Footer />
    </>
  );
}
