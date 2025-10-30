import React from 'react';
import { PinIcon } from './icons.jsx';
import { formatDate } from '../utils/dates.js';

const NoteCard = ({ note, onSelectNote, onTogglePin }) => (
  <div
    onClick={() => onSelectNote(note)}
    className="bg-card backdrop-blur-xl p-5 rounded-lg cursor-pointer border border-main hover:border-[var(--primary-grad-from)] transition-all group relative"
  >
    <button
      onClick={(e) => {
        e.stopPropagation();
        onTogglePin(note.id);
      }}
      className={`absolute top-2 right-2 p-1 rounded-full hover:bg-hover transition-opacity ${
        note.isPinned ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
      }`}
    >
      <PinIcon className={`h-4 w-4 ${note.isPinned ? 'text-[var(--primary-grad-from)]' : 'text-text-secondary'}`} filled={note.isPinned} />
    </button>
    <h4 className="text-lg font-semibold truncate mb-2 text-text-primary pr-6">{note.title}</h4>
    <div className="text-text-secondary text-sm line-clamp-3 h-16" dangerouslySetInnerHTML={{ __html: note.content || 'No content' }}></div>
    <div className="flex flex-wrap gap-2 mt-2">
      {note.tags?.map((tag) => (
        <span key={tag} className="text-xs bg-input px-2 py-0.5 rounded-full">
          #{tag}
        </span>
      ))}
    </div>
    <p className="text-xs text-text-secondary mt-4 opacity-70 group-hover:opacity-100 transition-opacity">
      Last updated: {formatDate(note.updatedAt)}
    </p>
  </div>
);

export default NoteCard;
