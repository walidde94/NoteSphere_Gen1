import React, { useEffect, useRef, useState } from 'react';

const AddGroupForm = ({ isVisible, onAdd, onCancel }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const formRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (formRef.current && !formRef.current.contains(event.target) && !event.target.closest('button[data-group-button]')) {
        onCancel();
      }
    };
    if (isVisible) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isVisible, onCancel]);

  if (!isVisible) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd(name, description);
    setName('');
    setDescription('');
  };

  return (
    <div ref={formRef} className="p-4 border-t border-main">
      <form onSubmit={handleSubmit} className="space-y-2">
        <input
          type="text"
          placeholder="New Group Name"
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full bg-input rounded-md px-3 py-2 text-sm border border-main focus:outline-none focus:ring-2 focus:ring-[var(--primary-grad-from)]"
        />
        <textarea
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows="2"
          className="w-full bg-input rounded-md px-3 py-2 text-sm border border-main focus:outline-none focus:ring-2 focus:ring-[var(--primary-grad-from)] resize-none"
        ></textarea>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="bg-hover px-3 py-1 text-xs rounded">
            Cancel
          </button>
          <button type="submit" className="bg-gradient-to-r from-primary to-secondary text-white px-3 py-1 text-xs rounded">
            Add
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddGroupForm;
