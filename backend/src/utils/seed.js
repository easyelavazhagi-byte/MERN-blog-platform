import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import { IMAGES_DIR } from '../routes/upload.js';

function escapeXml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function createEditorialSvg(filename, { bg1, bg2, accent, title, tag }) {
  const safeTag = escapeXml(tag);
  const safeTitle = escapeXml(title);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bg1}" />
      <stop offset="100%" stop-color="${bg2}" />
    </linearGradient>
    <radialGradient id="glow" cx="75%" cy="25%" r="55%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.45" />
      <stop offset="100%" stop-color="${accent}" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)" />
  <rect width="1200" height="630" fill="url(#glow)" />
  <g opacity="0.16" stroke="#ffffff" stroke-width="1">
    <line x1="0" y1="120" x2="1200" y2="120" />
    <line x1="0" y1="510" x2="1200" y2="510" />
    <line x1="120" y1="0" x2="120" y2="630" />
    <line x1="1080" y1="0" x2="1080" y2="630" />
  </g>
  <circle cx="980" cy="190" r="110" fill="${accent}" fill-opacity="0.22" />
  <circle cx="980" cy="190" r="64" fill="none" stroke="${accent}" stroke-width="3" stroke-opacity="0.7" />
  <rect x="120" y="165" rx="18" ry="18" width="190" height="36" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-opacity="0.55" />
  <text x="215" y="189" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="700" fill="#ffffff" letter-spacing="1.5">${safeTag}</text>
  <text x="120" y="295" font-family="Georgia, serif" font-size="54" font-weight="700" fill="#ffffff">${safeTitle}</text>
  <text x="120" y="455" font-family="system-ui, -apple-system, sans-serif" font-size="22" fill="#e2e8f0" opacity="0.85">Inkwell Engineering Journal • Full-Stack MERN</text>
</svg>`;
  fs.writeFileSync(path.join(IMAGES_DIR, filename), svg, 'utf8');
}

export async function seedDatabase() {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });

  const covers = [
    {
      file: 'cover-mern.svg',
      bg1: '#0f172a',
      bg2: '#1e293b',
      accent: '#38bdf8',
      title: 'Full-Stack MERN Architecture',
      tag: 'ARCHITECTURE',
    },
    {
      file: 'cover-auth.svg',
      bg1: '#18181b',
      bg2: '#27272a',
      accent: '#f59e0b',
      title: 'JWT Cookies & Session Flow',
      tag: 'SECURITY',
    },
    {
      file: 'cover-react.svg',
      bg1: '#042f2e',
      bg2: '#115e59',
      accent: '#34d399',
      title: 'Modern React Context Patterns',
      tag: 'FRONTEND',
    },
    {
      file: 'cover-mongo.svg',
      bg1: '#1e1b4b',
      bg2: '#312e81',
      accent: '#a78bfa',
      title: 'Designing Mongoose Schemas',
      tag: 'DATABASE',
    },
  ];

  for (const cover of covers) {
    createEditorialSvg(cover.file, cover);
  }

  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) return;

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('password123', salt);

  const [alex, maya] = await User.create([
    {
      username: 'alexrivera',
      email: 'alex@inkwell.dev',
      password: hashedPassword,
      bio: 'Full-stack TypeScript & MERN engineer writing about REST APIs, database modeling, and clean UI craft.',
    },
    {
      username: 'mayachen',
      email: 'maya@inkwell.dev',
      password: hashedPassword,
      bio: 'Frontend architect obsessed with readable typography, React state management, and fast developer workflows.',
    },
  ]);

  const posts = await Post.create([
    {
      title: 'Building a Full-Stack MERN Blog Application from Scratch',
      desc: `A complete MERN blog platform brings together four complementary layers: MongoDB for flexible document storage, Express for clean REST routing, React for an interactive editorial UI, and Node.js to orchestrate authentication and file uploads.\n\nWhen structuring the backend, separating Mongoose models (User, Post, Comment) from route handlers keeps business logic focused and testable. Protected routes rely on JWT tokens stored inside httpOnly cookies so the browser automatically sends session credentials without exposing tokens to arbitrary scripts.\n\nOn the frontend, React Router connects the public reading feed, individual post details with live comment threads, and authenticated publishing pages like Create Post, Edit Post, and My Blogs.`,
      photo: 'cover-mern.svg',
      username: alex.username,
      userId: alex._id,
      categories: ['MERN', 'React', 'Node.js'],
    },
    {
      title: 'How JWT Cookie Authentication Protects Your Blog APIs',
      desc: `Authentication is the backbone of any multi-author blogging platform. Readers should be able to browse articles and read comments openly, while creating, editing, and deleting posts or comments must belong strictly to verified authors.\n\nBy hashing passwords with bcrypt before saving users to MongoDB and issuing a signed JSON Web Token inside an httpOnly cookie on login, our Express verifyToken middleware validates every protected request.\n\nEven better, pairing cookie auth with a /api/auth/refetch endpoint lets React restore the user session seamlessly on page refresh.`,
      photo: 'cover-auth.svg',
      username: alex.username,
      userId: alex._id,
      categories: ['Security', 'Express', 'JWT'],
    },
    {
      title: 'Designing Clean Mongoose Schemas for Posts and Comments',
      desc: `Great content platforms feel effortless because their data model matches how readers and writers actually interact. In MongoDB, storing Posts and Comments in dedicated collections linked by ObjectId references prevents document bloat on popular articles with hundreds of replies.\n\nUsing Mongoose timestamps gives every article and comment automatic createdAt and updatedAt fields. On the read path, an aggregation query computes commentCount per post in a single round trip so the home feed stays snappy.`,
      photo: 'cover-mongo.svg',
      username: maya.username,
      userId: maya._id,
      categories: ['MongoDB', 'Database', 'Backend'],
    },
    {
      title: 'Crafting an Editorial Reading Experience with React and Tailwind',
      desc: `Technical blogs should be a joy to read. Generous line height, balanced column widths, subtle borders, and clear hierarchy between metadata and body prose make long-form tutorials far easier to digest.\n\nWith React Context holding the active user state and Axios handling API requests with credentials enabled, components like Navbar, HomePosts, and Comment stay declarative and easy to maintain.`,
      photo: 'cover-react.svg',
      username: maya.username,
      userId: maya._id,
      categories: ['React', 'UI/UX', 'Tailwind'],
    },
  ]);

  await Comment.create([
    {
      comment:
        'Really clear breakdown of how User, Post, and Comment models fit together. The httpOnly cookie + refetch pattern works smoothly!',
      author: maya.username,
      postId: posts[0]._id,
      userId: maya._id,
    },
    {
      comment:
        'Thanks Maya! Separating comments into their own collection also makes inline editing and deletion much cleaner.',
      author: alex.username,
      postId: posts[0]._id,
      userId: alex._id,
    },
    {
      comment:
        'Keeping ObjectId references on Comment.postId and running an aggregate for commentCount is such a clean pattern.',
      author: alex.username,
      postId: posts[2]._id,
      userId: alex._id,
    },
  ]);
}
