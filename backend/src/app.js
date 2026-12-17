import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import postRoutes from './routes/posts.js';
import commentRoutes from './routes/comments.js';
import uploadRoutes, { IMAGES_DIR } from './routes/upload.js';

export function createApp() {
  const app = express();

  const clientOrigin = process.env.CLIENT_URL || 'http://localhost:5175';
  app.use(
    cors({
      origin: [
        clientOrigin,
        'http://localhost:5175',
        'http://127.0.0.1:5175',
        'http://localhost:5174',
        'http://localhost:5173',
      ],
      credentials: true,
    })
  );

  app.use(express.json({ limit: '5mb' }));
  app.use(cookieParser());
  app.use('/images', express.static(IMAGES_DIR));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'mern-blog-backend' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/posts', postRoutes);
  app.use('/api/comments', commentRoutes);
  app.use('/api/upload', uploadRoutes);

  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    const message = err.message || 'Internal server error.';
    res.status(status).json({ message });
  });

  return app;
}
