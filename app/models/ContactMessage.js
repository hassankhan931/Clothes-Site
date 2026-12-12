import "server-only";
import { getDatabase } from "../lib/mongodb";

const globalForContactMessages = globalThis;
const COLLECTION_PROMISE_KEY =
  "__kCollectionContactMessagesCollectionPromise";

export async function getContactMessagesCollection() {
  if (!globalForContactMessages[COLLECTION_PROMISE_KEY]) {
    const collectionPromise = (async () => {
      const database = await getDatabase();
      const collection = database.collection("contactMessages");
      await collection.createIndex(
        { submissionId: 1 },
        { unique: true, name: "contact_message_submission_unique" },
      );
      await collection.createIndex(
        { createdAt: -1 },
        { name: "contact_message_created" },
      );
      return collection;
    })();

    globalForContactMessages[COLLECTION_PROMISE_KEY] = collectionPromise;
    void collectionPromise.catch(() => {
      if (
        globalForContactMessages[COLLECTION_PROMISE_KEY] === collectionPromise
      ) {
        delete globalForContactMessages[COLLECTION_PROMISE_KEY];
      }
    });
  }

  return globalForContactMessages[COLLECTION_PROMISE_KEY];
}

export async function saveContactMessage(message) {
  const collection = await getContactMessagesCollection();
  const document = { ...message, createdAt: new Date() };
  try {
    await collection.insertOne(document);
    return { created: true };
  } catch (error) {
    if (error?.code !== 11000) throw error;

    const duplicate = await collection.findOne(
      { submissionId: message.submissionId },
      { projection: { _id: 1 } },
    );
    if (!duplicate) throw error;
    return { created: false };
  }
}

export async function listContactMessages({ limit = 100, skip = 0 } = {}) {
  const collection = await getContactMessagesCollection();
  return collection
    .find({})
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .project({
      name: 1,
      email: 1,
      subject: 1,
      message: 1,
      createdAt: 1,
    })
    .toArray();
}
