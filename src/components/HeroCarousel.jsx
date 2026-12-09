import React, { useState, useEffect, useRef } from 'react';
import slide1 from '../assets/admin_dashboard.png';
import slide2 from '../assets/ticket_creation.png';

const SLIDES = [
  {
    src: slide1,
    alt: 'WHT_RBT admin dashboard',
  },
  {
    src: slide2,
    alt: 'WHT_RBT new ticket page',
  },
];

export default function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const carouselRef = useRef(null);
  const timerRef = useRef(null);

  const goToSlide = (n) => {
    const nextIndex = (n + SLIDES.length) % SLIDES.length;
    setActiveIndex(nextIndex);
    if (carouselRef.current) {
      carouselRef.current.scrollTo({
        left: carouselRef.current.clientWidth * nextIndex,
        behavior: 'smooth',
      });
    }
  };

  const restartTimer = () => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % SLIDES.length;
        if (carouselRef.current) {
          carouselRef.current.scrollTo({
            left: carouselRef.current.clientWidth * next,
            behavior: 'smooth',
          });
        }
        return next;
      });
    }, 5000);
  };

  useEffect(() => {
    restartTimer();
    return () => clearInterval(timerRef.current);
  }, []);

  const handleScroll = () => {
    if (!carouselRef.current) return;
    const { scrollLeft, clientWidth } = carouselRef.current;
    if (clientWidth > 0) {
      const k = Math.round(scrollLeft / clientWidth);
      if (k !== activeIndex) {
        setActiveIndex(k);
      }
    }
  };

  return (
    <div className="shots">
      <div className="pv-bar">
        <i></i>
        <i></i>
        <i></i>
      </div>
      <div
        className="carousel"
        id="carousel"
        ref={carouselRef}
        onScroll={handleScroll}
      >
        {SLIDES.map((slide) => (
          <div className="slide" key={slide.alt}>
            <img src={slide.src} alt={slide.alt} />
          </div>
        ))}
      </div>
      <div
        className="carousel-nav"
        id="carousel-nav"
        aria-label="Slide navigation"
      >
        {SLIDES.map((slide, idx) => (
          <button
            key={slide.alt}
            type="button"
            className={idx === activeIndex ? 'on' : ''}
            aria-label={`Go to slide ${idx + 1}`}
            onClick={() => {
              goToSlide(idx);
              restartTimer();
            }}
          />
        ))}
      </div>
    </div>
  );
}