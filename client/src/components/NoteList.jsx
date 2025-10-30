import React, { useState } from 'react';
import NoteCard from './NoteCard.jsx';
import { FilePlusIcon, SearchIcon } from './icons.jsx';

const NoteList = ({ notes, onSelectNote, onAddNote, onNewFromTemplate, onTogglePin, header, isTagView }) => {
  const [noteSearchTerm, setNoteSearchTerm] = useState('');
  const filteredNotes = notes.filter((note) => {
    const searchTerm = noteSearchTerm.toLowerCase();
    const titleMatch = note.title.toLowerCase().includes(searchTerm);
    const contentMatch = (note.content || '').replace(/<[^>]+>/g, '').toLowerCase().includes(searchTerm);
    return titleMatch || contentMatch;
  });

  const pinnedNotes = filteredNotes.filter((n) => n.isPinned);
  const otherNotes = filteredNotes.filter((n) => !n.isPinned);

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <h3 className="text-2xl font-bold text-text-primary">{header}</h3>
        <div className="flex items-center gap-4">
          <input
            type="text"
            placeholder="Search notes..."
            value={noteSearchTerm}
            onChange={(e) => setNoteSearchTerm(e.target.value)}
            className="bg-input rounded-md px-3 py-2 text-sm border border-main focus:outline-none focus:ring-2 focus:ring-[var(--primary-grad-from)] transition-all w-48"
          />
          <button
            onClick={() => onAddNote()}
            disabled={isTagView}
            title={isTagView ? 'Select a group to add a new note' : 'New Note'}
            className={`bg-gradient-to-r from-primary to-secondary text-white font-semibold py-2 px-4 rounded-md transition-opacity ${
              isTagView ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90'
            }`}
          >
            + New Note
          </button>
          <button
            onClick={onNewFromTemplate}
            disabled={isTagView}
            title={isTagView ? 'Select a group to add a new note' : 'New from Template'}
            className={`bg-card border border-main text-text-primary font-semibold py-2 px-4 rounded-md transition-opacity flex items-center gap-2 ${
              isTagView ? 'opacity-50 cursor-not-allowed' : 'hover:bg-hover'
            }`}
          >
            ✨ New from Template
          </button>
        </div>
      </div>

      {pinnedNotes.length > 0 && (
        <div className="mb-8">
          <h4 className="text-sm font-semibold text-text-secondary mb-3 uppercase tracking-wider">Pinned</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {pinnedNotes.map((note) => (
              <NoteCard key={note.id} note={note} onSelectNote={onSelectNote} onTogglePin={onTogglePin} />
            ))}
          </div>
        </div>
      )}

      {otherNotes.length > 0 && pinnedNotes.length > 0 && (
        <h4 className="text-sm font-semibold text-text-secondary mb-3 uppercase tracking-wider">Notes</h4>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {otherNotes.map((note) => (
          <NoteCard key={note.id} note={note} onSelectNote={onSelectNote} onTogglePin={onTogglePin} />
        ))}
      </div>

      {notes.length > 0 && filteredNotes.length === 0 && (
        <div className="text-text-secondary mt-16 text-center flex flex-col items-center">
          <SearchIcon className="h-12 w-12 mb-4" />
          <h3 className="text-lg">No notes found</h3>
          <p>Try a different search term.</p>
        </div>
      )}
      {notes.length === 0 && (
        <div className="text-text-secondary mt-16 text-center flex flex-col items-center">
          <FilePlusIcon className="h-12 w-12 mb-4" />
          <h3 className="text-lg">No notes yet</h3>
          <p>Click '+ New Note' to create your first one.</p>
        </div>
      )}
    </div>
  );
};

export default NoteList;
