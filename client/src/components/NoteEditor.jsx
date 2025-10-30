import React, { useCallback, useEffect, useState } from 'react';
import {
  SparklesIcon,
  PinIcon,
  ChecklistIcon,
  ListIcon,
  LinkIcon,
  ImageIcon,
  TableIcon,
  PictureIcon,
} from './icons.jsx';
import { AI_ACTIONS } from '../constants.js';

const NoteEditor = ({
  note,
  editorRef,
  titleRef,
  onContentChange,
  onDelete,
  onAiAction,
  onGenerateNote,
  execCmd,
  onSuggestTitle,
  openModal,
  onTogglePin,
  onAddTag,
  onRemoveTag,
  onGenerateImage,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [wordCount, setWordCount] = useState({ words: 0, chars: 0 });
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    if (note && editorRef.current && editorRef.current.innerHTML !== note.content) {
      editorRef.current.innerHTML = note.content;
    }
    if (note && titleRef.current) {
      titleRef.current.value = note.title;
    }
  }, [note, editorRef, titleRef]);

  const updateWordCount = useCallback(() => {
    if (editorRef.current) {
      const text = editorRef.current.innerText || '';
      setWordCount({
        words: text.trim().split(/\s+/).filter(Boolean).length,
        chars: text.length,
      });
    }
  }, [editorRef]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    const handleClick = (e) => {
      if (e.target.tagName === 'LI' && e.target.parentElement.classList.contains('checklist')) {
        e.target.classList.toggle('checked');
        onContentChange();
      }
    };

    editor.addEventListener('click', handleClick);
    updateWordCount();
    return () => editor.removeEventListener('click', handleClick);
  }, [editorRef, onContentChange, updateWordCount]);

  const handleEditorInput = () => {
    onContentChange();
    updateWordCount();
  };

  const handleGenerateClick = async () => {
    if (!note) return;
    setIsGenerating(true);
    const content = await onGenerateNote(note.title);
    if (editorRef.current) {
      editorRef.current.innerHTML = content;
      onContentChange();
      updateWordCount();
    }
    setIsGenerating(false);
  };

  const insertChecklist = () => execCmd('insertHTML', '<ul class="checklist"><li>List item</li></ul>');
  const insertTable = () => {
    const tableHTML = `
      <table border="1" style="width:100%; border-collapse: collapse;">
        <tr>
          <td style="border: 1px solid var(--text-secondary); padding: 8px;">&nbsp;</td>
          <td style="border: 1px solid var(--text-secondary); padding: 8px;">&nbsp;</td>
        </tr>
        <tr>
          <td style="border: 1px solid var(--text-secondary); padding: 8px;">&nbsp;</td>
          <td style="border: 1px solid var(--text-secondary); padding: 8px;">&nbsp;</td>
        </tr>
      </table><p><br></p>`;
    execCmd('insertHTML', tableHTML);
  };
  const addLink = () => {
    const url = prompt('Enter the URL:');
    if (url) execCmd('createLink', url);
  };
  const addImage = () => {
    const url = prompt('Enter the Image URL:');
    if (url) execCmd('insertImage', url);
  };

  const handleTagSubmit = (e) => {
    e.preventDefault();
    if (!note || !tagInput.trim()) return;
    onAddTag(note.id, tagInput);
    setTagInput('');
  };

  if (!note) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-text-secondary">
        <SparklesIcon className="h-16 w-16 mb-4 text-purple-400" />
        <h2 className="text-2xl font-bold text-text-primary mb-2">Select a note to start editing</h2>
      </div>
    );
  }

  const isNoteEmpty = !note.content || note.content === '<p>Start writing...</p>' || note.content === '<p><br></p>';

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3 flex-1">
          <input
            ref={titleRef}
            defaultValue={note.title}
            onChange={handleEditorInput}
            className="bg-input w-full rounded-lg px-4 py-2 text-lg font-semibold border border-main focus:outline-none focus:ring-2 focus:ring-[var(--primary-grad-from)]"
          />
          <button onClick={() => onTogglePin(note.id)} className="p-2 rounded-md border border-main hover:bg-hover">
            <PinIcon className={`h-4 w-4 ${note.isPinned ? 'text-[var(--primary-grad-from)]' : 'text-text-secondary'}`} filled={note.isPinned} />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onSuggestTitle} className="px-3 py-2 text-sm rounded-md border border-main hover:bg-hover">
            Suggest Title
          </button>
          <button onClick={() => openModal('export', note)} className="px-3 py-2 text-sm rounded-md border border-main hover:bg-hover">
            Export
          </button>
          <button onClick={onDelete} className="px-3 py-2 text-sm rounded-md border border-main hover:bg-hover text-red-400">
            Delete
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {(note.tags || []).map((tag) => (
          <span key={tag} className="px-2 py-1 text-xs bg-input border border-main rounded-full flex items-center gap-2">
            #{tag}
            <button onClick={() => onRemoveTag(note.id, tag)} className="text-text-secondary hover:text-red-400 text-xs">
              &times;
            </button>
          </span>
        ))}
        <form onSubmit={handleTagSubmit} className="flex items-center gap-2">
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            placeholder="Add tag"
            className="bg-input rounded-md px-2 py-1 text-xs border border-main focus:outline-none"
          />
        </form>
      </div>

      <div className="bg-card border border-main rounded-lg p-4 mb-4">
        <div className="flex flex-wrap items-center gap-1">
          <ToolbarButton onClick={() => execCmd('bold')}><strong>B</strong></ToolbarButton>
          <ToolbarButton onClick={() => execCmd('italic')}><em>I</em></ToolbarButton>
          <ToolbarButton onClick={() => execCmd('underline')}><u>U</u></ToolbarButton>
          <ToolbarSeparator />
          <ToolbarButton onClick={() => execCmd('insertUnorderedList')}><ListIcon className="h-4 w-4" /></ToolbarButton>
          <ToolbarButton onClick={() => execCmd('insertOrderedList')}><ListIcon className="h-4 w-4 rotate-90" /></ToolbarButton>
          <ToolbarButton onClick={insertChecklist}><ChecklistIcon className="h-4 w-4" /></ToolbarButton>
          <ToolbarSeparator />
          <ToolbarButton onClick={() => execCmd('formatBlock', '<h2>')}><span className="text-sm font-semibold">H2</span></ToolbarButton>
          <ToolbarButton onClick={() => execCmd('formatBlock', '<blockquote>')}><span className="text-sm">❝</span></ToolbarButton>
          <ToolbarSeparator />
          <ToolbarButton onClick={addLink}><LinkIcon className="h-4 w-4" /></ToolbarButton>
          <ToolbarButton onClick={addImage}><ImageIcon className="h-4 w-4" /></ToolbarButton>
          <ToolbarButton onClick={insertTable}><TableIcon className="h-4 w-4" /></ToolbarButton>
          <ToolbarSeparator />
          <ToolbarButton onClick={() => onAiAction(AI_ACTIONS.IMPROVE)}><SparklesIcon className="h-4 w-4" /></ToolbarButton>
          <ToolbarButton onClick={onGenerateImage}><PictureIcon className="h-4 w-4" /></ToolbarButton>
        </div>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleEditorInput}
        className="flex-1 bg-card border border-main rounded-lg p-5 prose prose-invert max-w-none overflow-y-auto focus:outline-none"
        style={{ minHeight: '320px' }}
      />

      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-text-secondary">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => onAiAction(AI_ACTIONS.SUMMARIZE)} className="px-3 py-1.5 rounded-full bg-input hover:bg-hover">
            Summarize
          </button>
          <button onClick={() => onAiAction(AI_ACTIONS.ACTION_ITEMS)} className="px-3 py-1.5 rounded-full bg-input hover:bg-hover">
            Action Items
          </button>
          <button onClick={() => onAiAction(AI_ACTIONS.BRAINSTORM)} className="px-3 py-1.5 rounded-full bg-input hover:bg-hover">
            Brainstorm
          </button>
          <button onClick={() => onAiAction(AI_ACTIONS.SIMPLIFY)} className="px-3 py-1.5 rounded-full bg-input hover:bg-hover">
            Simplify
          </button>
          <button onClick={() => onAiAction(AI_ACTIONS.TRANSLATE_SPANISH)} className="px-3 py-1.5 rounded-full bg-input hover:bg-hover">
            Translate 🇪🇸
          </button>
        </div>
        <div className="flex items-center gap-3">
          <span>
            {wordCount.words} words · {wordCount.chars} chars
          </span>
          <button
            onClick={handleGenerateClick}
            disabled={isGenerating}
            className="bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-md hover:opacity-90 disabled:opacity-60"
          >
            {isGenerating ? 'Generating...' : 'Auto-write'}
          </button>
        </div>
      </div>

      {isNoteEmpty && (
        <div className="mt-6 bg-card border border-dashed border-main rounded-lg p-6 text-center text-text-secondary">
          <p className="mb-2">✨ Tip: Highlight text and choose an AI action to rewrite, summarize, or translate instantly.</p>
          <p>Select "Auto-write" to generate a first draft from the title.</p>
        </div>
      )}
    </div>
  );
};

const ToolbarSeparator = () => <div className="h-4 w-px bg-[var(--border-color)] mx-1" />;
const ToolbarButton = ({ children, onClick }) => (
  <button onClick={onClick} className="p-1.5 rounded-md hover:bg-hover transition-colors text-text-primary">
    {children}
  </button>
);

export default NoteEditor;
