import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/bangladesh_top_work";
const dbName = process.env.MONGODB_DB_NAME || "bangladesh_top_work";

function getClient() {
  if (!global._mongoClient) {
    global._mongoClient = new MongoClient(uri);
  }
  return global._mongoClient;
}

export const mongoClient = getClient();

export function normalizeBdMobile(raw) {
  let digits = String(raw || "").replace(/\D/g, "");
  if (digits.startsWith("8801") && digits.length === 13) {
    digits = digits.slice(2);
  }
  return digits;
}

export async function getDb() {
  if (!global._mongoClientPromise) {
    global._mongoClientPromise = mongoClient.connect();
  }
  const connected = await global._mongoClientPromise;
  const db = connected.db(dbName);

  if (!global._userIndexesReady) {
    global._userIndexesReady = true;
    db.collection("user")
      .createIndex(
        { mobile: 1 },
        {
          unique: true,
          partialFilterExpression: { mobile: { $type: "string", $gt: "" } },
        }
      )
      .catch(() => {});
  }
  return db;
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
  const seq = res?.seq ?? res?.value?.seq ?? 0;
  if (!seq || seq < 10000) {
    await db.collection("counters").updateOne(
      { _id: "user_numeric_id" },
      { $set: { seq: 34408 } },
      { upsert: true }
    );
    return 34408;
  }
  return seq;
}