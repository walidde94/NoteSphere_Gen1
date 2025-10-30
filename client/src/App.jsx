import React, { useCallback, useEffect, useRef, useState } from 'react';
import api from './services/api.js';
import { callGemini, generateImage } from './services/ai.js';
import { AI_ACTIONS, THEMES } from './constants.js';
import AuthScreen from './components/AuthScreen.jsx';
import Spinner from './components/Spinner.jsx';
import AddGroupForm from './components/AddGroupForm.jsx';
import NoteList from './components/NoteList.jsx';
import NoteEditor from './components/NoteEditor.jsx';
import SettingsScreen from './components/SettingsScreen.jsx';
import ProfileScreen from './components/ProfileScreen.jsx';
import Modal from './components/Modal.jsx';
import AIModal from './components/AIModal.jsx';
import WelcomeScreen from './components/WelcomeScreen.jsx';
import {
  PencilIcon,
  TrashIcon,
  MenuIcon,
  FolderIcon,
  ProfileIcon,
  SettingsIcon,
} from './components/icons.jsx';

const debounce = (func, delay) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), delay);
  };
};

const normalizeGroup = (group) => ({ ...group, id: group._id });
const normalizeNote = (note) => ({ ...note, id: note._id, groupId: note.group });

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState('dark-purple');
  const [groups, setGroups] = useState([]);
  const [notes, setNotes] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [selectedNote, setSelectedNote] = useState(null);
  const [view, setView] = useState('list');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [modal, setModal] = useState({ isOpen: false, type: '', data: null });
  const [aiModal, setAiModal] = useState({ isOpen: false, isLoading: false, suggestion: '', error: '', action: '' });
  const [groupSearchTerm, setGroupSearchTerm] = useState('');
  const [isAddingGroup, setIsAddingGroup] = useState(false);
  const [selectedTag, setSelectedTag] = useState(null);

  const editorRef = useRef(null);
  const titleRef = useRef(null);
  const dragItem = useRef(null);
  const dragOverItem = useRef(null);

  useEffect(() => {
    const fetchInitial = async () => {
      try {
        const storedTheme = localStorage.getItem('notesphere-theme');
        if (storedTheme && THEMES[storedTheme]) {
          setTheme(storedTheme);
        }

        const meResponse = await api.get('/auth/me').catch(() => null);
        if (meResponse?.data) {
          setUser(meResponse.data);
          const [groupsRes, notesRes] = await Promise.all([api.get('/groups'), api.get('/notes')]);
          setGroups(groupsRes.data.map(normalizeGroup));
          setNotes(notesRes.data.map(normalizeNote));
        }
      } catch (error) {
        console.error('Failed to bootstrap app', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInitial();
  }, []);

  useEffect(() => {
    localStorage.setItem('notesphere-theme', theme);
    const root = document.documentElement;
    const themeColors = THEMES[theme];
    Object.entries(themeColors).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  }, [theme]);

  useEffect(() => {
    if (!selectedNote) return;
    const updated = notes.find((n) => n.id === selectedNote.id);
    if (updated) {
      setSelectedNote(updated);
    }
  }, [notes, selectedNote]);

  const handleLogin = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    setUser(response.data);
    const [groupsRes, notesRes] = await Promise.all([api.get('/groups'), api.get('/notes')]);
    setGroups(groupsRes.data.map(normalizeGroup));
    setNotes(notesRes.data.map(normalizeNote));
  };

  const handleSignUp = async (email, password) => {
    const response = await api.post('/auth/register', { email, password });
    setUser(response.data);
    setGroups([]);
    setNotes([]);
  };

  const handleSignOut = async () => {
    await api.post('/auth/logout');
    setUser(null);
    setGroups([]);
    setNotes([]);
    setSelectedGroup(null);
    setSelectedNote(null);
  };

  const handleSelectGroup = (group) => {
    setSelectedGroup(group);
    setSelectedNote(null);
    setView('list');
    setSelectedTag(null);
    if (window.innerWidth < 768 && sidebarOpen) {
      setSidebarOpen(false);
    }
  };

  const handleSelectNote = (note) => {
    setSelectedNote(note);
    setView('editor');
  };

  const handleBackToList = () => {
    setSelectedNote(null);
    setView('list');
  };

  const handleAddGroup = async (name, description) => {
    if (!name.trim()) return;
    const response = await api.post('/groups', { name, description });
    const newGroup = normalizeGroup(response.data);
    setGroups((prev) => [...prev, newGroup]);
    setIsAddingGroup(false);
    handleSelectGroup(newGroup);
  };

  const handleUpdateGroup = async (groupId, name, description) => {
    if (!name.trim()) return;
    const response = await api.put(`/groups/${groupId}`, { name, description });
    const updated = normalizeGroup(response.data);
    setGroups((prev) => prev.map((g) => (g.id === groupId ? updated : g)));
    if (selectedGroup?.id === groupId) {
      setSelectedGroup(updated);
    }
    closeModal();
  };

  const handleDeleteGroup = async (groupId) => {
    await api.delete(`/groups/${groupId}`);
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
    setNotes((prev) => prev.filter((n) => n.groupId !== groupId));
    if (selectedGroup?.id === groupId) {
      setSelectedGroup(null);
      setSelectedNote(null);
    }
    closeModal();
  };

  const handleAddNote = async (title = 'Untitled Note', content = '<p>Start writing...</p>') => {
    if (!selectedGroup) return;
    const response = await api.post('/notes', { groupId: selectedGroup.id, title, content });
    const newNote = normalizeNote(response.data);
    setNotes((prev) => [newNote, ...prev]);
    handleSelectNote(newNote);
  };

  const handleDeleteNote = async (noteId) => {
    await api.delete(`/notes/${noteId}`);
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
    handleBackToList();
    closeModal();
  };

  const handleTogglePin = async (noteId) => {
    const note = notes.find((n) => n.id === noteId);
    if (!note) return;
    const updated = { ...note, isPinned: !note.isPinned };
    setNotes((prev) =>
      prev
        .map((n) => (n.id === noteId ? updated : n))
        .sort((a, b) => Number(b.isPinned) - Number(a.isPinned))
    );
    try {
      await api.put(`/notes/${noteId}`, { isPinned: updated.isPinned });
    } catch (error) {
      console.error('Failed to toggle pin', error);
    }
  };

  const handleAddTag = async (noteId, tag) => {
    if (!tag.trim()) return;
    const note = notes.find((n) => n.id === noteId);
    if (!note) return;
    const tags = Array.from(new Set([...(note.tags || []), tag.trim()]));
    setNotes((prev) => prev.map((n) => (n.id === noteId ? { ...n, tags } : n)));
    await api.put(`/notes/${noteId}`, { tags });
  };

  const handleRemoveTag = async (noteId, tag) => {
    const note = notes.find((n) => n.id === noteId);
    if (!note) return;
    const tags = (note.tags || []).filter((t) => t !== tag);
    setNotes((prev) => prev.map((n) => (n.id === noteId ? { ...n, tags } : n)));
    await api.put(`/notes/${noteId}`, { tags });
  };

  const handleDragStart = (e, position) => {
    dragItem.current = position;
  };

  const handleDragEnter = (e, position) => {
    dragOverItem.current = position;
    const groupsCopy = [...groups];
    const dragItemContent = groupsCopy[dragItem.current];
    groupsCopy.splice(dragItem.current, 1);
    groupsCopy.splice(dragOverItem.current, 0, dragItemContent);
    dragItem.current = dragOverItem.current;
    dragOverItem.current = null;
    setGroups(groupsCopy);
  };

  const handleDragEnd = async () => {
    try {
      await api.put('/groups/reorder', { orderedIds: groups.map((g) => g.id) });
    } catch (error) {
      console.error('Failed to persist group order', error);
      const { data } = await api.get('/groups');
      setGroups(data.map(normalizeGroup));
    } finally {
      dragItem.current = null;
      dragOverItem.current = null;
    }
  };

  const debouncedUpdate = useCallback(
    debounce(async (noteId, newTitle, newContent) => {
      setNotes((prevNotes) =>
        prevNotes.map((n) =>
          n.id === noteId ? { ...n, title: newTitle || 'Untitled Note', content: newContent } : n
        )
      );
      try {
        await api.put(`/notes/${noteId}`, { title: newTitle, content: newContent });
      } catch (error) {
        console.error('Failed to update note', error);
      }
    }, 700),
    []
  );

  const handleEditorChange = () => {
    if (selectedNote && titleRef.current && editorRef.current) {
      debouncedUpdate(selectedNote.id, titleRef.current.value, editorRef.current.innerHTML);
    }
  };

  const execCmd = (command, value = null) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      editorRef.current.focus();
    }
    handleEditorChange();
  };

  const handleAiAction = async (action) => {
    const noteLevelActions = [
      AI_ACTIONS.SUMMARIZE,
      AI_ACTIONS.ACTION_ITEMS,
      AI_ACTIONS.GENERATE_QUIZ,
      AI_ACTIONS.EXPLAIN_THIS,
      AI_ACTIONS.CONTINUE_WRITING,
    ];

    const selection = window.getSelection();
    let textToProcess = selection?.toString().trim();

    if (!textToProcess && noteLevelActions.includes(action)) {
      textToProcess = editorRef.current?.innerText || '';
    }

    if (!textToProcess) {
      setAiModal({ isOpen: true, isLoading: false, suggestion: '', error: 'Please select text or add content before asking the AI.', action });
      return;
    }

    setAiModal({ isOpen: true, isLoading: true, suggestion: '', error: '', action });

    let systemPrompt = '';
    switch (action) {
      case AI_ACTIONS.SUMMARIZE:
        systemPrompt = 'Summarize the following text concisely. Respond only with the summary.';
        break;
      case AI_ACTIONS.ACTION_ITEMS:
        systemPrompt = 'Extract all action items from the following text as a bulleted list. If none, say so.';
        break;
      case AI_ACTIONS.BRAINSTORM:
        systemPrompt = 'Brainstorm ideas based on the following text. Format as a list.';
        break;
      case AI_ACTIONS.SIMPLIFY:
        systemPrompt = 'Simplify the following text to make it easier to understand. Respond only with the simplified text.';
        break;
      case AI_ACTIONS.EXPLAIN_THIS:
        systemPrompt = 'Explain the following concept in a clear, beginner-friendly way. Respond only with the explanation.';
        break;
      case AI_ACTIONS.GENERATE_QUIZ:
        systemPrompt = "Create a 3-5 question quiz (mix of multiple-choice and true/false) based on the following text. Provide answers under an 'Answers' heading.";
        break;
      case AI_ACTIONS.PERSUASIVE:
        systemPrompt = 'Rewrite the following text to be more persuasive.';
        break;
      case AI_ACTIONS.EXPAND:
        systemPrompt = 'Expand on the following point with more detail.';
        break;
      case AI_ACTIONS.CONTINUE_WRITING:
        systemPrompt = 'Continue writing from the following text, keeping the same tone and style.';
        break;
      case AI_ACTIONS.TRANSLATE_SPANISH:
      case AI_ACTIONS.TRANSLATE_FRENCH:
      case AI_ACTIONS.TRANSLATE_GERMAN:
      case AI_ACTIONS.TRANSLATE_JAPANESE: {
        const language = action.split(' ').pop();
        systemPrompt = `Translate the following text to ${language}. Respond only with the translation.`;
        break;
      }
      default:
        systemPrompt = `Perform this action: "${action}". Respond only with the improved text.`;
    }

    try {
      const suggestion = await callGemini(systemPrompt, textToProcess);
      setAiModal({ isOpen: true, isLoading: false, suggestion, error: '', action });
    } catch (error) {
      setAiModal({ isOpen: true, isLoading: false, suggestion: '', error: `Failed to get suggestion. ${error.message}`, action });
    }
  };

  const handleGenerateImage = async () => {
    const selection = window.getSelection();
    const prompt = selection?.toString().trim();
    if (!prompt) {
      setAiModal({ isOpen: true, isLoading: false, suggestion: '', error: 'Please select text that describes the image you want to generate.', action: 'Generating Image' });
      return;
    }

    setAiModal({ isOpen: true, isLoading: true, suggestion: '', error: '', action: 'Generating Image' });

    try {
      const imageUrl = await generateImage(prompt);
      execCmd('insertImage', imageUrl);
      closeAiModal();
    } catch (error) {
      setAiModal({ isOpen: true, isLoading: false, suggestion: '', error: `Failed to generate image. ${error.message}`, action: 'Generating Image' });
    }
  };

  const handleGenerateNoteFromTemplate = async (templateTopic) => {
    if (!templateTopic) return;
    closeModal();
    setAiModal({ isOpen: true, isLoading: true, suggestion: '', error: '', action: 'Generating Template' });
    try {
      const systemPrompt = `You are a productivity expert. Create a structured note template for the following topic: "${templateTopic}". Use HTML tags like <h2>, <ul>, <li>, and <strong>. Include placeholders like '[Details]'. Respond only with the HTML content for the note body.`;
      const content = await callGemini(systemPrompt, templateTopic);
      await handleAddNote(templateTopic, content);
    } catch (error) {
      console.error('Template generation error', error);
    } finally {
      setAiModal({ isOpen: false, isLoading: false, suggestion: '', error: '', action: '' });
    }
  };

  const handleSuggestTitle = async () => {
    if (!editorRef.current || !editorRef.current.innerText.trim()) return;
    const content = editorRef.current.innerText;
    setAiModal({ isOpen: true, isLoading: true, suggestion: '', error: '', action: 'Suggesting Title' });
    try {
      const systemPrompt = 'Generate a concise and descriptive title for the following note content. Respond only with the title, no quotes or labels.';
      const title = await callGemini(systemPrompt, content.substring(0, 2000));
      if (titleRef.current) {
        titleRef.current.value = title.replace(/"/g, '');
        handleEditorChange();
      }
    } catch (error) {
      console.error('Title suggestion error', error);
    } finally {
      setAiModal({ isOpen: false, isLoading: false, suggestion: '', error: '', action: '' });
    }
  };

  const handleGenerateNote = async (title) => {
    const systemPrompt = `Write a detailed, well-structured note for the title: "${title}". Use paragraphs, headings, and bolding.`;
    try {
      return await callGemini(systemPrompt, title);
    } catch (error) {
      console.error('Gemini note generation error:', error);
      return '<p style="color: red;">Error generating content. Please try again.</p>';
    }
  };

  const replaceTextWithSuggestion = () => {
    const selection = window.getSelection();
    if (selection.rangeCount > 0 && selection.toString().trim()) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      range.insertNode(document.createTextNode(aiModal.suggestion));
    } else if (editorRef.current) {
      editorRef.current.innerHTML = aiModal.suggestion.replace(/\n/g, '<br>');
    }
    handleEditorChange();
    closeAiModal();
  };

  const openModal = (type, data = null) => setModal({ isOpen: true, type, data });
  const closeModal = () => setModal({ isOpen: false, type: '', data: null });
  const closeAiModal = () => setAiModal({ isOpen: false, isLoading: false, suggestion: '', error: '', action: '' });

  const filteredGroups = groups.filter((group) => group.name.toLowerCase().includes(groupSearchTerm.toLowerCase()));
  const allTags = [...new Set(notes.flatMap((note) => note.tags || []))];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background text-text-primary">
        <Spinner />
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onLogin={handleLogin} onSignUp={handleSignUp} />;
  }

  const renderView = () => {
    if (selectedTag) {
      const taggedNotes = notes.filter((note) => note.tags && note.tags.includes(selectedTag));
      return (
        <NoteList
          notes={taggedNotes}
          onSelectNote={handleSelectNote}
          onAddNote={handleAddNote}
          onNewFromTemplate={() => openModal('template')}
          header={`Notes tagged with #${selectedTag}`}
          onTogglePin={handleTogglePin}
          isTagView
        />
      );
    }

    switch (view) {
      case 'editor':
        return (
          <NoteEditor
            key={selectedNote?.id}
            note={selectedNote}
            editorRef={editorRef}
            titleRef={titleRef}
            onContentChange={handleEditorChange}
            onDelete={() => openModal('deleteNote', selectedNote)}
            onAiAction={handleAiAction}
            onGenerateNote={handleGenerateNote}
            execCmd={execCmd}
            onSuggestTitle={handleSuggestTitle}
            openModal={openModal}
            onTogglePin={handleTogglePin}
            onAddTag={handleAddTag}
            onRemoveTag={handleRemoveTag}
            onGenerateImage={handleGenerateImage}
          />
        );
      case 'settings':
        return <SettingsScreen currentTheme={theme} onThemeChange={setTheme} setView={setView} />;
      case 'profile':
        return <ProfileScreen user={user} onSignOut={handleSignOut} setView={setView} />;
      case 'list':
      default:
        if (groups.length === 0) {
          return <WelcomeScreen onCreateGroup={() => setIsAddingGroup(true)} />;
        }
        if (!selectedGroup) {
          return (
            <div className="h-full flex flex-col items-center justify-center text-text-secondary">
              <FolderIcon className="h-16 w-16 mb-4" />
              <h3 className="text-xl">Select a group to begin</h3>
              <p>Your notes are waiting.</p>
            </div>
          );
        }
        return (
          <NoteList
            notes={notes.filter((n) => n.groupId === selectedGroup.id)}
            onSelectNote={handleSelectNote}
            onAddNote={handleAddNote}
            onNewFromTemplate={() => openModal('template')}
            onTogglePin={handleTogglePin}
            header="Notes"
          />
        );
    }
  };

  return (
    <>
      <div className="h-screen w-screen bg-background text-text-primary flex overflow-hidden font-sans">
        <style>{`
          :root {
            --background: #0D0D0F;
            --text-primary: #EAEAEA;
            --text-secondary: #A0A0A0;
            --sidebar-bg: rgba(0, 0, 0, 0.3);
            --header-bg: rgba(0, 0, 0, 0.2);
            --border-color: rgba(168, 85, 247, 0.2);
            --primary-grad-from: #a855f7;
            --primary-grad-to: #3b82f6;
            --card-bg: rgba(16, 16, 18, 0.8);
            --input-bg: rgba(0, 0, 0, 0.3);
            --hover-bg: rgba(255, 255, 255, 0.05);
          }
          .bg-background { background-color: var(--background); }
          .text-text-primary { color: var(--text-primary); }
          .text-text-secondary { color: var(--text-secondary); }
          .bg-sidebar { background-color: var(--sidebar-bg); }
          .bg-header { background-color: var(--header-bg); }
          .border-main { border-color: var(--border-color); }
          .bg-card { background-color: var(--card-bg); }
          .bg-input { background-color: var(--input-bg); }
          .hover\\:bg-hover:hover { background-color: var(--hover-bg); }
          .from-primary { --tw-gradient-from: var(--primary-grad-from); --tw-gradient-to: transparent; }
          .to-secondary { --tw-gradient-to: var(--primary-grad-to); }
          .prose blockquote { border-left-color: var(--primary-grad-from); }
        `}</style>

        <aside
          className={`bg-sidebar backdrop-blur-xl border-r border-main flex-shrink-0 flex flex-col transition-all duration-300 ${
            sidebarOpen ? 'w-72' : 'w-0'
          }`}
        >
          <div className="p-4 border-b border-main flex justify-between items-center h-16">
            <h1
              className="text-xl font-bold text-text-primary tracking-wider cursor-pointer"
              onClick={() => {
                setView('list');
                setSelectedGroup(null);
                setSelectedTag(null);
              }}
            >
              NoteSphere
            </h1>
          </div>
          <div className="p-4">
            <input
              type="text"
              placeholder="Search groups..."
              value={groupSearchTerm}
              onChange={(e) => setGroupSearchTerm(e.target.value)}
              className="w-full bg-input rounded-md px-3 py-2 text-sm border border-main focus:outline-none focus:ring-2 focus:ring-[var(--primary-grad-from)] transition-all"
            />
          </div>
          <nav className="flex-1 overflow-y-auto p-4 space-y-1">
            {filteredGroups.map((group, index) => (
              <div
                key={group.id}
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragEnter={(e) => handleDragEnter(e, index)}
                onDragEnd={handleDragEnd}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => handleSelectGroup(group)}
                className={`group flex justify-between items-center p-3 rounded-md cursor-pointer transition-all ${
                  selectedGroup?.id === group.id && !selectedTag
                    ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-lg'
                    : 'hover:bg-hover'
                }`}
              >
                <div className="truncate">
                  <span className="font-semibold">{group.name}</span>
                  <p className="text-xs text-text-secondary">{new Date(group.updatedAt).toLocaleString()}</p>
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2 items-center">
                  <PencilIcon
                    onClick={(e) => {
                      e.stopPropagation();
                      openModal('editGroup', group);
                    }}
                    className="h-4 w-4 text-text-secondary hover:text-text-primary"
                  />
                  <TrashIcon
                    onClick={(e) => {
                      e.stopPropagation();
                      openModal('deleteGroup', group);
                    }}
                    className="h-4 w-4 text-text-secondary hover:text-red-400"
                  />
                </div>
              </div>
            ))}
          </nav>
          {allTags.length > 0 && (
            <div className="p-4 border-t border-main">
              <h3 className="text-sm font-semibold text-text-secondary mb-2">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(tag)}
                    className={`px-2 py-1 text-xs rounded-full ${
                      selectedTag === tag
                        ? 'bg-gradient-to-r from-primary to-secondary text-white'
                        : 'bg-input hover:bg-hover'
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
          )}
          <AddGroupForm isVisible={isAddingGroup} onAdd={handleAddGroup} onCancel={() => setIsAddingGroup(false)} />
          {!isAddingGroup && (
            <div className="p-4 border-t border-main">
              <button
                onClick={() => setIsAddingGroup(true)}
                data-group-button="true"
                className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white font-semibold py-2 px-4 rounded-md transition-opacity"
              >
                + New Group
              </button>
            </div>
          )}
        </aside>

        <main className="flex-1 flex flex-col transition-all duration-300">
          <header className="bg-header backdrop-blur-xl border-b border-main h-16 flex items-center px-6 justify-between flex-shrink-0">
            <div className="flex items-center gap-4">
              <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-full hover:bg-hover">
                <MenuIcon className="h-6 w-6" />
              </button>
              {selectedGroup && (view === 'list' || view === 'editor') && !selectedTag && (
                <h2 className="text-lg font-semibold truncate text-text-primary">{selectedGroup.name}</h2>
              )}
              {selectedTag && (
                <button onClick={() => setSelectedTag(null)} className="text-sm text-blue-400 hover:text-blue-300">
                  Clear Tag Filter
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setView('profile')} className="p-2 rounded-full hover:bg-hover text-text-secondary">
                <ProfileIcon className="h-5 w-5" />
              </button>
              <button onClick={() => setView('settings')} className="p-2 rounded-full hover:bg-hover text-text-secondary">
                <SettingsIcon className="h-5 w-5" />
              </button>
              {view === 'editor' && (
                <button onClick={handleBackToList} className="text-sm text-blue-400 hover:text-blue-300 transition-colors ml-2">
                  &larr; Back to Notes
                </button>
              )}
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-2 sm:p-4 md:p-6 lg:p-8">{renderView()}</div>
        </main>
      </div>

      {modal.isOpen && (
        <Modal
          {...modal}
          onClose={closeModal}
          onAddGroup={handleAddGroup}
          onUpdateGroup={handleUpdateGroup}
          onDeleteGroup={handleDeleteGroup}
          onDeleteNote={handleDeleteNote}
          onGenerateTemplate={handleGenerateNoteFromTemplate}
        />
      )}
      {aiModal.isOpen && <AIModal {...aiModal} onClose={closeAiModal} onReplace={replaceTextWithSuggestion} />}
    </>
  );
}

export default App;
