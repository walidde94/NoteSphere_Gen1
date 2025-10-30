import asyncHandler from 'express-async-handler';
import Group from '../models/Group.js';
import Note from '../models/Note.js';

export const getGroups = asyncHandler(async (req, res) => {
  const groups = await Group.find({ user: req.user._id }).sort({ position: 1, updatedAt: -1 });
  res.json(groups);
});

export const createGroup = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  if (!name?.trim()) {
    res.status(400);
    throw new Error('Group name is required');
  }

  const count = await Group.countDocuments({ user: req.user._id });
  const group = await Group.create({
    name: name.trim(),
    description: description?.trim() || '',
    position: count,
    user: req.user._id,
  });

  res.status(201).json(group);
});

export const updateGroup = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const group = await Group.findOne({ _id: req.params.id, user: req.user._id });

  if (!group) {
    res.status(404);
    throw new Error('Group not found');
  }

  if (!name?.trim()) {
    res.status(400);
    throw new Error('Group name is required');
  }

  group.name = name.trim();
  group.description = description?.trim() || '';
  await group.save();

  res.json(group);
});

export const deleteGroup = asyncHandler(async (req, res) => {
  const group = await Group.findOne({ _id: req.params.id, user: req.user._id });

  if (!group) {
    res.status(404);
    throw new Error('Group not found');
  }

  await Note.deleteMany({ group: group._id, user: req.user._id });
  await group.deleteOne();

  res.json({ message: 'Group deleted' });
});

export const reorderGroups = asyncHandler(async (req, res) => {
  const { orderedIds } = req.body;

  if (!Array.isArray(orderedIds)) {
    res.status(400);
    throw new Error('orderedIds must be an array');
  }

  const groups = await Group.find({ user: req.user._id });
  const groupMap = new Map(groups.map((g) => [g._id.toString(), g]));

  await Promise.all(
    orderedIds.map((id, index) => {
      const group = groupMap.get(id);
      if (!group) return null;
      group.position = index;
      return group.save();
    })
  );

  const updatedGroups = await Group.find({ user: req.user._id }).sort({ position: 1 });
  res.json(updatedGroups);
});
