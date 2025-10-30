import React from 'react';
import { SparklesIcon } from './icons.jsx';

const WelcomeScreen = ({ onCreateGroup }) => (
  <div className="h-full flex flex-col items-center justify-center text-center text-text-secondary animate-fade-in">
    <SparklesIcon className="h-16 w-16 mb-4 text-purple-400" />
    <h2 className="text-2xl font-bold text-text-primary mb-2">Welcome to NoteSphere!</h2>
    <p className="max-w-md mb-6">
      Your intelligent note-taking assistant is ready. Organize your thoughts into groups and power up your writing with AI.
    </p>
    <button
      onClick={onCreateGroup}
      className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white font-semibold py-2 px-5 rounded-md transition-opacity"
    >
      + Create Your First Group
    </button>
  </div>
);

export default WelcomeScreen;
