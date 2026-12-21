import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/bangladesh_top_work";
const dbName = process.env.MONGODB_DB_NAME || "bangladesh_top_work";

const options = {
  maxPoolSize: 10,
  minPoolSize: 0,
  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000,
  socketTimeoutMS: 20000,
};

function getClient() {
  if (!global._mongoClient) {
    global._mongoClient = new MongoClient(uri, options);
  }
  return global._mongoClient;
}

export const mongoClient = getClient();

export async function getDb() {
  try {
    if (!global._mongoClientPromise) {
      global._mongoClientPromise = mongoClient.connect().catch((err) => {
        global._mongoClientPromise = undefined;
        throw err;
      });
    }
    const connected = await global._mongoClientPromise;
    return connected.db(dbName);
  } catch (err) {
    global._mongoClientPromise = undefined;
    throw err;
  }
}

export function getSyncDb() {
  return mongoClient.db(dbName);
}

export async function getNextNumericUserId() {
  const db = await getDb();
  const res = await db.collection("counters").findOneAndUpdate(
    { _id: "user_numeric_id" },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" }
  );
  if (!res || res.seq < 10000) {
    await db.collection("counters").updateOne(
      { _id: "user_numeric_id" },
      { $set: { seq: 34408 } },
      { upsert: true }
    );
    return 34408;
  }
  return res.seq;
}