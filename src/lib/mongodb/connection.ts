import "server-only";

import { MongoClient, type Db } from "mongodb";

// In development Next.js reloads modules via HMR; caching on globalThis avoids
// opening a new connection on every reload.
const globalForMongo = globalThis as typeof globalThis & {
  __incomeEstimatorMongoClientPromise?: Promise<MongoClient>;
};

function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function getClientPromise(): Promise<MongoClient> {
  const existingPromise =
    globalForMongo.__incomeEstimatorMongoClientPromise;
  if (existingPromise) {
    return existingPromise;
  }

  const uri = getRequiredEnv("MONGODB_URI");
  const client = new MongoClient(uri);
  const clientPromise = client.connect().catch((error: unknown) => {
    // Do not keep a rejected promise cached.
    globalForMongo.__incomeEstimatorMongoClientPromise = undefined;
    throw error;
  });
  globalForMongo.__incomeEstimatorMongoClientPromise = clientPromise;
  return clientPromise;
}

export async function getDatabase(): Promise<Db> {
  const dbName = getRequiredEnv("MONGODB_DB");
  const client = await getClientPromise();
  return client.db(dbName);
}
