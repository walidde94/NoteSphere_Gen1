import React, { useState } from 'react';
import { SparklesIcon } from './icons.jsx';
import Spinner from './Spinner.jsx';
import { AI_ACTIONS } from '../constants.js';

const AIModal = ({ isLoading, suggestion, error, onClose, onReplace, action }) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard
      .writeText(suggestion)
      .then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      })
      .catch((err) => console.error('Failed to copy text:', err));
  };

  const isNoteAction =
    action === AI_ACTIONS.SUMMARIZE ||
    action === AI_ACTIONS.ACTION_ITEMS ||
    action === AI_ACTIONS.BRAINSTORM ||
    action === AI_ACTIONS.EXPLAIN_THIS ||
    action === AI_ACTIONS.GENERATE_QUIZ ||
    (typeof action === 'string' && action.startsWith('Translate'));

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-card border border-main rounded-lg shadow-2xl w-full max-w-2xl p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-text-primary">
          <SparklesIcon className="h-5 w-5 text-purple-400" /> AI Assistant
        </h3>
        {isLoading && (
          <div className="flex flex-col items-center justify-center min-h-[150px]">
            <Spinner />
            <p className="mt-4 text-text-secondary">Thinking...</p>
          </div>
        )}
        {error && <p className="text-red-400 bg-red-900/50 p-3 rounded-md">{error}</p>}
        {suggestion && (
          <div>
            <p className="text-text-secondary mb-2">Suggestion:</p>
            <div className="bg-input rounded-md p-4 max-h-60 overflow-y-auto border border-main">
              <p className="whitespace-pre-wrap">{suggestion}</p>
            </div>
          </div>
        )}
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onClose} className="bg-hover px-4 py-2 rounded-md transition-colors">
            Close
          </button>
          {suggestion && isNoteAction && (
            <button onClick={handleCopy} className="bg-hover px-4 py-2 rounded-md">
              {isCopied ? 'Copied!' : 'Copy'}
            </button>
          )}
          {suggestion && !isNoteAction && (
            <button onClick={onReplace} className="bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-md">
              Replace Text
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIModal;
