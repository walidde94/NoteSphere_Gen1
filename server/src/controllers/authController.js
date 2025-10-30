import asyncHandler from 'express-async-handler';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { createToken } from '../utils/createToken.js';

const TOKEN_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const register = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Email and password are required');
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    res.status(400);
    throw new Error('Email is already registered');
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({ email, password: hashedPassword });

  const token = createToken(user._id);

  res
    .cookie('token', token, TOKEN_COOKIE_OPTIONS)
    .status(201)
    .json({ id: user._id, email: user.email });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Email and password are required');
  }

  const user = await User.findOne({ email });
  if (!user) {
    res.status(401);
    throw new Error('Invalid credentials');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    res.status(401);
    throw new Error('Invalid credentials');
  }

  const token = createToken(user._id);

  res
    .cookie('token', token, TOKEN_COOKIE_OPTIONS)
    .json({ id: user._id, email: user.email });
});

export const logout = asyncHandler(async (req, res) => {
  res
    .cookie('token', '', {
      ...TOKEN_COOKIE_OPTIONS,
      maxAge: 0,
    })
    .json({ message: 'Logged out' });
});

export const me = asyncHandler(async (req, res) => {
  if (!req.user) {
    res.status(401);
    throw new Error('Not authorized');
  }
  res.json({ id: req.user._id, email: req.user.email });
});
