import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/bangladesh_top_work";
const dbName = process.env.MONGODB_DB_NAME || "bangladesh_top_work";

const CLIENT_OPTIONS = {
  maxPoolSize: 5,
  minPoolSize: 0,
  maxIdleTimeMS: 10000,
  serverSelectionTimeoutMS: 8000,
  connectTimeoutMS: 10000,
  socketTimeoutMS: 20000,
  heartbeatFrequencyMS: 10000,
  retryReads: true,
  retryWrites: true,
};

export function isMongoTransientError(err) {
  if (!err) return false;
  const msg = String(err?.message || "") + " " + String(err?.cause?.message || "");
  const name = String(err?.name || "") + " " + String(err?.cause?.name || "");
  const code = String(err?.code || err?.body?.code || "");
  return (
    /Topology is closed|MongoTopologyClosedError|MongoServerSelectionError|MongoNetworkError|MongoNotConnectedError|PoolClosedError|ECONNRESET|ETIMEDOUT|EPIPE|socket|FAILED_TO_GET_SESSION/i.test(
      `${name} ${msg} ${code}`
    )
  );
}

function isClientDead(client) {
  if (!client) return true;
  const topo = client.topology;
  if (!topo) return false;
  if (typeof topo.isDestroyed === "function" && topo.isDestroyed()) return true;
  if (topo.s && (topo.s.state === "closed" || topo.s.state === "closing")) return true;
  return false;
}

export function resetMongoClient() {
  const oldClient = globalThis._mongoClient;
  globalThis._mongoClient = undefined;
  globalThis._mongoClientPromise = undefined;
  if (oldClient) {
    try {
      oldClient.close().catch(() => {});
    } catch {}
  }
  return getHealthyClient();
}

function getHealthyClient() {
  if (isClientDead(globalThis._mongoClient)) {
    const old = globalThis._mongoClient;
    globalThis._mongoClient = new MongoClient(uri, CLIENT_OPTIONS);
    globalThis._mongoClientPromise = undefined;
    if (old) {
      try {
        old.close().catch(() => {});
      } catch {}
    }
  }
  return globalThis._mongoClient;
}

// Export live Proxy so any direct import of mongoClient never holds a closed client
export const mongoClient = new Proxy(
  {},
  {
    get(_target, prop) {
      const client = getHealthyClient();
      const value = client[prop];
      return typeof value === "function" ? value.bind(client) : value;
    },
  }
);

export async function getDb() {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const client = getHealthyClient();
      if (!globalThis._mongoClientPromise) {
        globalThis._mongoClientPromise = client.connect().catch((err) => {
          globalThis._mongoClientPromise = undefined;
          throw err;
        });
      }
      const connected = await globalThis._mongoClientPromise;
      if (isClientDead(connected)) {
        resetMongoClient();
        continue;
      }
      return connected.db(dbName);
    } catch (err) {
      resetMongoClient();
      if (attempt === 1) throw err;
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  return getHealthyClient().db(dbName);
}

export async function withMongoRetry(operation) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const db = await getDb();
      return await operation(db);
    } catch (err) {
      if (attempt === 0 && isMongoTransientError(err)) {
        resetMongoClient();
        await new Promise((r) => setTimeout(r, 150));
        continue;
      }
      throw err;
    }
  }
}

const RETRYABLE_COLLECTION_METHODS = new Set([
  "findOne",
  "insertOne",
  "insertMany",
  "updateOne",
  "updateMany",
  "replaceOne",
  "findOneAndUpdate",
  "findOneAndDelete",
  "findOneAndReplace",
  "deleteOne",
  "deleteMany",
  "countDocuments",
  "estimatedDocumentCount",
  "distinct",
]);

function createResilientCollection(colName, colOptions) {
  return new Proxy(
    {},
    {
      get(_target, prop) {
        if (typeof prop === "string" && RETRYABLE_COLLECTION_METHODS.has(prop)) {
          return async (...args) => {
            for (let attempt = 0; attempt < 2; attempt++) {
              try {
                const db = await getDb();
                const col = db.collection(colName, colOptions);
                return await col[prop](...args);
              } catch (err) {
                if (attempt === 0 && isMongoTransientError(err)) {
                  resetMongoClient();
                  await new Promise((r) => setTimeout(r, 150));
                  continue;
                }
                throw err;
              }
            }
          };
        }
        const liveCol = getHealthyClient().db(dbName).collection(colName, colOptions);
        const value = liveCol[prop];
        return typeof value === "function" ? value.bind(liveCol) : value;
      },
    }
  );
}

// Live Proxy for Better Auth mongodbAdapter(db) so it NEVER gets stuck on a closed topology
export function getSyncDb() {
  return new Proxy(
    {},
    {
      get(_target, prop) {
        if (prop === "collection") {
          return (colName, colOptions) => createResilientCollection(colName, colOptions);
        }
        const liveDb = getHealthyClient().db(dbName);
        const value = liveDb[prop];
        return typeof value === "function" ? value.bind(liveDb) : value;
      },
    }
  );
}

export function normalizeBdMobile(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.startsWith("880") && digits.length === 13) {
    return digits.slice(2);
  }
  if (digits.startsWith("1") && digits.length === 10) {
    return "0" + digits;
  }
  return digits;
}

export async function getNextNumericUserId() {
  return withMongoRetry(async (db) => {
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
  });
}