import React, { useState, useEffect } from 'react';

const THEME_OPTIONS = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'Match my device' },
];

const applyThemeToDocument = (themeValue) => {
  try {
    localStorage.setItem('wr_theme', themeValue);
    const isDark =
      themeValue === 'dark' ||
      (themeValue === 'system' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  } catch (e) {
    // Ignore storage errors
  }
};

export default function appearencesettingsCard() {
  const [selectedTheme, setSelectedTheme] = useState(() => {
    try {
      return localStorage.getItem('wr_theme') || 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    applyThemeToDocument(selectedTheme);
  }, [selectedTheme]);

  return (
    <div className="ticket-section">
      <h3>Appearance</h3>
      <div className="section-sub">
        Choose how WHT_RBT looks. This applies on every page and is saved in this browser.
      </div>
      <div className="seg" id="theme-seg">
        {THEME_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={selectedTheme === option.id ? 'on' : ''}
            onClick={() => setSelectedTheme(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}