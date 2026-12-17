import express from 'express';
import mongoose from 'mongoose';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import User from '../models/User.js';
import { verifyToken } from '../middleware/verifyToken.js';

const router = express.Router();

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function attachCommentCounts(posts) {
  if (!posts.length) return [];
  const postIds = posts.map((p) => p._id);
  const counts = await Comment.aggregate([
    { $match: { postId: { $in: postIds } } },
    { $group: { _id: '$postId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
  return posts.map((p) => {
    const obj = p.toObject ? p.toObject() : p;
    return { ...obj, commentCount: countMap.get(obj._id.toString()) ?? 0 };
  });
}

// POST /api/posts/create
router.post('/create', verifyToken, async (req, res, next) => {
  try {
    const title = req.body?.title?.trim();
    const desc = req.body?.desc?.trim();
    const photo = req.body?.photo?.trim() || '';
    const rawCats = Array.isArray(req.body?.categories)
      ? req.body.categories
      : [];
    const categories = rawCats
      .map((c) => String(c).trim())
      .filter(Boolean);

    if (!title || !desc) {
      return res
        .status(400)
        .json({ message: 'Post title and description are required.' });
    }

    const author = await User.findById(req.userId).select('username');
    if (!author) {
      return res.status(404).json({ message: 'Author account not found.' });
    }

    const newPost = new Post({
      title,
      desc,
      photo,
      categories,
      userId: req.userId,
      username: author.username,
    });
    const savedPost = await newPost.save();
    return res.status(201).json({ ...savedPost.toObject(), commentCount: 0 });
  } catch (err) {
    next(err);
  }
});

// PUT /api/posts/:id
router.put('/:id', verifyToken, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }
    if (post.userId.toString() !== req.userId) {
      return res
        .status(403)
        .json({ message: 'You can only edit your own blog posts.' });
    }

    const updates = {};
    if (req.body.title?.trim()) updates.title = req.body.title.trim();
    if (req.body.desc?.trim()) updates.desc = req.body.desc.trim();
    if (typeof req.body.photo === 'string') updates.photo = req.body.photo.trim();
    if (Array.isArray(req.body.categories)) {
      updates.categories = req.body.categories
        .map((c) => String(c).trim())
        .filter(Boolean);
    }

    const updatedPost = await Post.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );
    const [enriched] = await attachCommentCounts([updatedPost]);
    return res.status(200).json(enriched);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/posts/:id
router.delete('/:id', verifyToken, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }
    if (post.userId.toString() !== req.userId) {
      return res
        .status(403)
        .json({ message: 'You can only delete your own blog posts.' });
    }

    await Promise.all([
      Post.findByIdAndDelete(req.params.id),
      Comment.deleteMany({ postId: req.params.id }),
    ]);

    return res.status(200).json({ message: 'Post and its comments deleted.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/posts/user/:userId
router.get('/user/:userId', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.userId)) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }
    const posts = await Post.find({ userId: req.params.userId }).sort({
      createdAt: -1,
    });
    const enriched = await attachCommentCounts(posts);
    return res.status(200).json(enriched);
  } catch (err) {
    next(err);
  }
});

// GET /api/posts/:id
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }
    const [enriched] = await attachCommentCounts([post]);
    return res.status(200).json(enriched);
  } catch (err) {
    next(err);
  }
});

// GET /api/posts
router.get('/', async (req, res, next) => {
  try {
    const queryFilter = {};
    const search = req.query?.search?.trim();
    const category = req.query?.category?.trim();

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      queryFilter.$or = [
        { title: regex },
        { desc: regex },
        { username: regex },
        { categories: regex },
      ];
    }

    if (category && category !== 'All') {
      queryFilter.categories = {
        $elemMatch: { $regex: new RegExp(`^${escapeRegex(category)}$`, 'i') },
      };
    }

    const posts = await Post.find(queryFilter).sort({ createdAt: -1 });
    const enriched = await attachCommentCounts(posts);
    return res.status(200).json(enriched);
  } catch (err) {
    next(err);
  }
});

export default router;
