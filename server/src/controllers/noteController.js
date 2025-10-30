import asyncHandler from 'express-async-handler';
import Note from '../models/Note.js';
import Group from '../models/Group.js';

export const getNotes = asyncHandler(async (req, res) => {
  const { groupId, tag } = req.query;
  const filter = { user: req.user._id };

  if (groupId) {
    filter.group = groupId;
  }

  if (tag) {
    filter.tags = tag;
  }

  const notes = await Note.find(filter).sort({ isPinned: -1, updatedAt: -1 });
  res.json(notes);
});

export const createNote = asyncHandler(async (req, res) => {
  const { groupId, title, content } = req.body;

  if (!groupId) {
    res.status(400);
    throw new Error('groupId is required');
  }

  const group = await Group.findOne({ _id: groupId, user: req.user._id });
  if (!group) {
    res.status(404);
    throw new Error('Group not found');
  }

  const note = await Note.create({
    group: group._id,
    user: req.user._id,
    title: title?.trim() || 'Untitled Note',
    content: content || '<p>Start writing...</p>',
  });

  res.status(201).json(note);
});

export const updateNote = asyncHandler(async (req, res) => {
  const { title, content, isPinned, tags, groupId } = req.body;
  const note = await Note.findOne({ _id: req.params.id, user: req.user._id });

  if (!note) {
    res.status(404);
    throw new Error('Note not found');
  }

  if (groupId) {
    const group = await Group.findOne({ _id: groupId, user: req.user._id });
    if (!group) {
      res.status(404);
      throw new Error('Group not found');
    }
    note.group = group._id;
  }

  if (typeof title === 'string') {
    note.title = title.trim() || 'Untitled Note';
  }

  if (typeof content === 'string') {
    note.content = content;
  }

  if (typeof isPinned === 'boolean') {
    note.isPinned = isPinned;
  }

  if (Array.isArray(tags)) {
    note.tags = [...new Set(tags.map((tag) => tag.trim()).filter(Boolean))];
  }

  await note.save();
  res.json(note);
});

export const deleteNote = asyncHandler(async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, user: req.user._id });

  if (!note) {
    res.status(404);
    throw new Error('Note not found');
  }

  await note.deleteOne();
  res.json({ message: 'Note deleted' });
});
