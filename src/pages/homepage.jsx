
import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/theme.css';
import '../styles/homepage.css';
import Navbar from '../components/navbar';
import HeroCarousel from '../components/HeroCarousel';
import FeaturesSection from '../components/FeaturesSection';
import HowItWorksSection from '../components/HowitWorksSection';
import Footer from '../components/Footer';



export default function HomePage() {
  return (
    <>
      <Navbar />

      <div
        className="hero fog"
        
      >
        <div className="wrap">
          <div>
            <span className="eyebrow">Welcome to WHT_RBT</span>
            <h1>
              IT support that <span>remembers.</span>
            </h1>
            <p className="tagline">
              Where making and managing tasks are fast, easy and simple.
            </p>
            <p className="lead">
              Report a problem, follow it to the fix, and let our assistant
              suggest answers from tickets the team has already solved.
            </p>
            <div className="cta">
              <Link className="btn" to="/register">
                Get started
              </Link>
              <Link className="btn ghost" to="/login">
                Log in
              </Link>
            </div>
          </div>

          <HeroCarousel />
        </div>
      </div>

      <FeaturesSection />
      <HowItWorksSection />
      <Footer />
    </>
  );
}