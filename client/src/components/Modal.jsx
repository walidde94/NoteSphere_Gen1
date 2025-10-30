import React, { useState } from 'react';

const Modal = ({ type, data, onClose, onAddGroup, onUpdateGroup, onDeleteGroup, onDeleteNote, onGenerateTemplate }) => {
  const [name, setName] = useState(data?.name || '');
  const [description, setDescription] = useState(data?.description || '');
  const [templateTopic, setTemplateTopic] = useState('');

  const handleExport = (format) => {
    const content = data.content;
    let fileContent = '';
    let fileExtension = 'txt';
    let mimeType = 'text/plain';

    if (format === 'md') {
      fileExtension = 'md';
      mimeType = 'text/markdown';
      fileContent = content
        .replace(/<p>/g, '')
        .replace(/<\/p>/g, '\n\n')
        .replace(/<h2>/g, '## ')
        .replace(/<\/h2>/g, '\n')
        .replace(/<strong>/g, '**')
        .replace(/<\/strong>/g, '**');
    } else {
      fileContent = content.replace(/<[^>]+>/g, '');
    }

    const blob = new Blob([fileContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.title}.${fileExtension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onClose();
  };

  const renderContent = () => {
    switch (type) {
      case 'export':
        return (
          <>
            <h3 className="text-lg font-semibold mb-4 text-text-primary">Export Note</h3>
            <p className="text-sm text-text-secondary mb-4">Choose a format to download your note.</p>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={onClose} className="bg-hover px-4 py-2 rounded-md transition-colors">
                Cancel
              </button>
              <button onClick={() => handleExport('txt')} className="bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-md">
                as Text (.txt)
              </button>
              <button onClick={() => handleExport('md')} className="bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-md">
                as Markdown (.md)
              </button>
            </div>
          </>
        );
      case 'template':
        return (
          <>
            <h3 className="text-lg font-semibold mb-4 text-text-primary">✨ New Note from AI Template</h3>
            <p className="text-sm text-text-secondary mb-4">What kind of note do you want to create?</p>
            <input
              type="text"
              value={templateTopic}
              onChange={(e) => setTemplateTopic(e.target.value)}
              placeholder="e.g., Meeting Agenda, Project Plan..."
              className="w-full bg-input rounded-lg px-4 py-2.5 text-sm border border-main focus:outline-none focus:ring-2 focus:ring-[var(--primary-grad-from)] transition-all mb-3"
            />
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={onClose} className="bg-hover px-4 py-2 rounded-md transition-colors">
                Cancel
              </button>
              <button onClick={() => onGenerateTemplate(templateTopic)} className="bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-md">
                Create
              </button>
            </div>
          </>
        );
      case 'editGroup':
        return (
          <>
            <h3 className="text-lg font-semibold mb-4">Edit Group</h3>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Group Name"
              className="w-full bg-input rounded-lg px-4 py-2.5 text-sm border border-main focus:outline-none focus:ring-2 focus:ring-[var(--primary-grad-from)] transition-all mb-3"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (Optional)"
              className="w-full bg-input rounded-lg px-4 py-2.5 text-sm border border-main focus:outline-none focus:ring-2 focus:ring-[var(--primary-grad-from)] h-24 resize-none transition-all"
            ></textarea>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={onClose} className="bg-hover px-4 py-2 rounded-md transition-colors">
                Cancel
              </button>
              <button onClick={() => onUpdateGroup(data.id, name, description)} className="bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-md">
                Save
              </button>
            </div>
          </>
        );
      case 'deleteGroup':
      case 'deleteNote':
        return (
          <>
            <h3 className="text-lg font-semibold mb-2">{type === 'deleteGroup' ? 'Delete Group' : 'Delete Note'}</h3>
            <p className="text-text-secondary mb-4">
              Are you sure you want to delete "{data.name || data.title}"? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={onClose} className="bg-hover px-4 py-2 rounded-md transition-colors">
                Cancel
              </button>
              <button
                onClick={() => (type === 'deleteGroup' ? onDeleteGroup(data.id) : onDeleteNote(data.id))}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md"
              >
                Delete
              </button>
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-card border border-main rounded-lg shadow-2xl w-full max-w-md p-6">{renderContent()}</div>
    </div>
  );
};

export default Modal;
