import 'dotenv/config';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';
import { seedDatabase } from './utils/seed.js';

const PORT = Number(process.env.PORT) || 5055;

async function start() {
  const { isMemory } = await connectDB();
  await seedDatabase();

  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(
      `[Inkwell Blog API] Listening on http://localhost:${PORT} (MongoDB: ${
        isMemory ? 'in-memory instance' : 'configured URI'
      })`
    );
  });

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('[Inkwell Blog API] Failed to start:', err);
  process.exit(1);
});
