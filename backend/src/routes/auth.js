import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { getJwtSecret, verifyToken } from '../middleware/verifyToken.js';

const router = express.Router();

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function sanitizeUser(user) {
  const { password: _removed, ...info } = user.toObject ? user.toObject() : user;
  return info;
}

function issueSession(res, user) {
  const token = jwt.sign(
    { _id: user._id.toString(), username: user.username, email: user.email },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
  res.cookie('token', token, COOKIE_OPTIONS);
  return token;
}

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const username = req.body?.username?.trim();
    const email = req.body?.email?.trim().toLowerCase();
    const password = req.body?.password;
    const bio = req.body?.bio?.trim();

    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ message: 'Username, email, and password are required.' });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 6 characters long.' });
    }

    const existing = await User.findOne({
      $or: [{ email }, { username }],
    });
    if (existing) {
      const field = existing.email === email ? 'Email' : 'Username';
      return res.status(409).json({ message: `${field} is already taken.` });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      ...(bio ? { bio } : {}),
    });
    const savedUser = await newUser.save();
    const token = issueSession(res, savedUser);

    return res.status(201).json({ ...sanitizeUser(savedUser), token });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const identifier = (req.body?.email || req.body?.username || '').trim();
    const password = req.body?.password;

    if (!identifier || !password) {
      return res
        .status(400)
        .json({ message: 'Email/username and password are required.' });
    }

    const user = await User.findOne({
      $or: [{ email: identifier.toLowerCase() }, { username: identifier }],
    });
    if (!user) {
      return res.status(404).json({ message: 'Account not found.' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Incorrect password.' });
    }

    const token = issueSession(res, user);
    return res.status(200).json({ ...sanitizeUser(user), token });
  } catch (err) {
    next(err);
  }
});

// GET & POST /api/auth/logout
function handleLogout(_req, res) {
  res
    .clearCookie('token', { sameSite: 'lax', httpOnly: true })
    .status(200)
    .json({ message: 'Logged out successfully.' });
}
router.get('/logout', handleLogout);
router.post('/logout', handleLogout);

// GET /api/auth/refetch
router.get('/refetch', verifyToken, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.status(200).json(user);
  } catch (err) {
    next(err);
  }
});

export default router;
