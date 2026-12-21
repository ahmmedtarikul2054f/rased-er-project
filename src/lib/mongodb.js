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
export function normalizeBdMobile(raw) {
  if (!raw) return "";
  const bnMap = { "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9" };
  let digits = String(raw).replace(/[০-৯]/g, (d) => bnMap[d]).replace(/\D/g, "");
  if (digits.startsWith("880") && digits.length === 13) digits = "0" + digits.slice(3);
  else if (digits.startsWith("88") && digits.length === 13) digits = digits.slice(2);
  else if (digits.length === 10 && digits.startsWith("1")) digits = "0" + digits;
  return digits;
}