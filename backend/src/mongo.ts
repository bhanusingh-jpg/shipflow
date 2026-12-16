import { MongoMemoryServer } from 'mongodb-memory-server';

let memory: MongoMemoryServer | null = null;

/** Resolves Mongo URI — uses in-memory Mongo when USE_MEMORY_MONGO=true (no Docker needed). */
export async function resolveMongoUri(configured?: string): Promise<string> {
  if (process.env.USE_MEMORY_MONGO === 'true') {
    memory = await MongoMemoryServer.create();
    const uri = memory.getUri('shipflow');
    console.log(`Using in-memory MongoDB at ${uri}`);
    return uri;
  }
  return configured || 'mongodb://localhost:27017/shipflow';
}
