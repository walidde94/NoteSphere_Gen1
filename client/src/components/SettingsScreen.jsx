import React from 'react';
import { THEMES } from '../constants.js';

const SettingsScreen = ({ currentTheme, onThemeChange, setView }) => {
  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <h2 className="text-2xl font-bold text-text-primary mb-6">Settings</h2>
      <div className="bg-card border border-main rounded-lg p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Appearance</h3>
        <div className="space-y-2">
          <p className="text-text-secondary text-sm">Select a theme for the application.</p>
          <div className="flex flex-wrap gap-4">
            {Object.keys(THEMES).map((themeKey) => (
              <button
                key={themeKey}
                onClick={() => onThemeChange(themeKey)}
                className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
                  currentTheme === themeKey
                    ? 'ring-2 ring-[var(--primary-grad-from)] text-text-primary'
                    : 'bg-input text-text-secondary hover:bg-hover'
                }`}
              >
                {THEMES[themeKey].name}
              </button>
            ))}
          </div>
        </div>
      </div>
      <button onClick={() => setView('list')} className="text-sm text-blue-400 hover:text-blue-300 transition-colors mt-8">
        &larr; Back to Notes
      </button>
    </div>
  );
};

export default SettingsScreen;
