import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BINARY_DIR = path.resolve(__dirname, '../../.mongodb-binaries');

let memoryServer = null;

/**
 * Connect Mongoose to MONGO_URI when configured, or fall back to an
 * automatic in-memory MongoDB instance so the app works zero-config.
 */
export async function connectDB(customUri) {
  if (mongoose.connection.readyState === 1) {
    return { uri: mongoose.connection.host, isMemory: Boolean(memoryServer) };
  }

  const configuredUri = (customUri ?? process.env.MONGO_URI ?? '').trim();

  if (configuredUri) {
    await mongoose.connect(configuredUri);
    return { uri: configuredUri, isMemory: false };
  }

  memoryServer = await MongoMemoryServer.create({
    instance: { dbName: 'mern_blog_db' },
    binary: { downloadDir: BINARY_DIR },
  });
  const uri = memoryServer.getUri();
  await mongoose.connect(uri);
  return { uri, isMemory: true };
}

/**
 * Gracefully close Mongoose and stop any running in-memory MongoDB server.
 */
export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
