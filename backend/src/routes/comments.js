import express from 'express';
import mongoose from 'mongoose';
import Comment from '../models/Comment.js';
import Post from '../models/Post.js';
import User from '../models/User.js';
import { verifyToken } from '../middleware/verifyToken.js';

const router = express.Router();

// POST /api/comments/create
router.post('/create', verifyToken, async (req, res, next) => {
  try {
    const commentText = req.body?.comment?.trim();
    const postId = req.body?.postId;

    if (!commentText || !postId) {
      return res
        .status(400)
        .json({ message: 'Comment text and postId are required.' });
    }
    if (!mongoose.isValidObjectId(postId)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const [post, author] = await Promise.all([
      Post.findById(postId),
      User.findById(req.userId).select('username'),
    ]);

    if (!post) {
      return res.status(404).json({ message: 'Blog post not found.' });
    }
    if (!author) {
      return res.status(404).json({ message: 'User account not found.' });
    }

    const newComment = new Comment({
      comment: commentText,
      author: author.username,
      postId,
      userId: req.userId,
    });
    const savedComment = await newComment.save();
    return res.status(201).json(savedComment);
  } catch (err) {
    next(err);
  }
});

// PUT /api/comments/:id
router.put('/:id', verifyToken, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid comment ID.' });
    }

    const commentText = req.body?.comment?.trim();
    if (!commentText) {
      return res.status(400).json({ message: 'Comment cannot be empty.' });
    }

    const existing = await Comment.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Comment not found.' });
    }
    if (existing.userId.toString() !== req.userId) {
      return res
        .status(403)
        .json({ message: 'You can only edit your own comments.' });
    }

    existing.comment = commentText;
    const updated = await existing.save();
    return res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/comments/:id
router.delete('/:id', verifyToken, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid comment ID.' });
    }

    const existing = await Comment.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    const post = await Post.findById(existing.postId).select('userId');
    const isCommentOwner = existing.userId.toString() === req.userId;
    const isPostOwner = post && post.userId.toString() === req.userId;

    if (!isCommentOwner && !isPostOwner) {
      return res
        .status(403)
        .json({ message: 'You are not allowed to delete this comment.' });
    }

    await Comment.findByIdAndDelete(req.params.id);
    return res.status(200).json({ message: 'Comment deleted.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/comments/post/:postId
router.get('/post/:postId', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.postId)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }
    const comments = await Comment.find({ postId: req.params.postId }).sort({
      createdAt: -1,
    });
    return res.status(200).json(comments);
  } catch (err) {
    next(err);
  }
});

export default router;
