import express from 'express';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import { verifyToken } from '../middleware/verifyToken.js';

const router = express.Router();

// GET /api/users/:id
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.status(200).json(user);
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/:id
router.put('/:id', verifyToken, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }
    if (req.userId !== req.params.id) {
      return res
        .status(403)
        .json({ message: 'You can only update your own profile.' });
    }

    const updates = {};
    if (req.body.username?.trim()) updates.username = req.body.username.trim();
    if (req.body.email?.trim())
      updates.email = req.body.email.trim().toLowerCase();
    if (typeof req.body.bio === 'string') updates.bio = req.body.bio.trim();

    if (req.body.password) {
      if (req.body.password.length < 6) {
        return res
          .status(400)
          .json({ message: 'Password must be at least 6 characters long.' });
      }
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(req.body.password, salt);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (updates.username) {
      await Promise.all([
        Post.updateMany(
          { userId: req.params.id },
          { $set: { username: updates.username } }
        ),
        Comment.updateMany(
          { userId: req.params.id },
          { $set: { author: updates.username } }
        ),
      ]);
    }

    return res.status(200).json(updatedUser);
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ message: 'Username or email is already in use.' });
    }
    next(err);
  }
});

// DELETE /api/users/:id
router.delete('/:id', verifyToken, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }
    if (req.userId !== req.params.id) {
      return res
        .status(403)
        .json({ message: 'You can only delete your own account.' });
    }

    const userPosts = await Post.find({ userId: req.params.id }).select('_id');
    const postIds = userPosts.map((p) => p._id);

    await Promise.all([
      User.findByIdAndDelete(req.params.id),
      Post.deleteMany({ userId: req.params.id }),
      Comment.deleteMany({
        $or: [{ userId: req.params.id }, { postId: { $in: postIds } }],
      }),
    ]);

    res
      .clearCookie('token', { sameSite: 'lax', httpOnly: true })
      .status(200)
      .json({ message: 'User account and associated content deleted.' });
  } catch (err) {
    next(err);
  }
});

export default router;
