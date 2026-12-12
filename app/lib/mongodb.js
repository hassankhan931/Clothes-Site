import { MongoClient } from "mongodb";

const globalForMongo = globalThis;
const CLIENT_PROMISE_KEY = "__kCollectionMongoClientPromise";

export class MongoConfigurationError extends Error {
  constructor(message) {
    super(message);
    this.name = "MongoConfigurationError";
  }
}

export async function getMongoClient() {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    throw new MongoConfigurationError(
      "MongoDB is not configured. Set the MONGODB_URI environment variable.",
    );
  }

  if (!globalForMongo[CLIENT_PROMISE_KEY]) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      minPoolSize: 0,
      maxIdleTimeMS: 60000,
      serverSelectionTimeoutMS: 10000,
    });
    const clientPromise = client.connect();
    globalForMongo[CLIENT_PROMISE_KEY] = clientPromise;

    void clientPromise.catch(() => {
      if (globalForMongo[CLIENT_PROMISE_KEY] === clientPromise) {
        delete globalForMongo[CLIENT_PROMISE_KEY];
      }
    });
  }

  return globalForMongo[CLIENT_PROMISE_KEY];
}

export async function getDatabase() {
  const client = await getMongoClient();
  return client.db();
}
