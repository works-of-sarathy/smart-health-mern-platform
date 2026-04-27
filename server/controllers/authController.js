import jwt from 'jsonwebtoken';
import { body } from 'express-validator';
import User from '../models/User.js';

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES || '30d' });

export const registerValidation = [
  body('username').trim().isLength({ min: 2, max: 30 }).withMessage('Username must be 2–30 characters'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];
export const loginValidation = [
  body('username').notEmpty().withMessage('Username required'),
  body('password').notEmpty().withMessage('Password required'),
];

export const register = async (req, res, next) => {
  try {
    const { username, password, email } = req.body;
    if (await User.findOne({ username }))
      return res.status(409).json({ error: 'Username already taken' });
    const user = await User.create({ username, password, email });
    res.status(201).json({ token: sign(user._id), user: { id: user._id, username: user.username } });
  } catch (err) { next(err); }
};

export const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username }).select('+password');
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ error: 'Invalid username or password' });
    res.json({ token: sign(user._id), user: { id: user._id, username: user.username } });
  } catch (err) { next(err); }
};

export const getMe = async (req, res) => {
  res.json({ user: req.user });
};

export const updateProfile = async (req, res, next) => {
  try {
    const allowed = ['email', 'avatar', 'profile', 'preferences'];
    const update = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) update[k] = req.body[k]; });
    const user = await User.findByIdAndUpdate(req.user._id, { $set: update }, { new: true, runValidators: true });
    res.json({ user });
  } catch (err) { next(err); }
};