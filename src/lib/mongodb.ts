import { MongoClient, Db } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set");

// Serverless: reuse one client across invocations (and hot reloads in dev).
const g = globalThis as unknown as {
  _mongo?: Promise<MongoClient>;
  _indexes?: Promise<void>;
};

const client = g._mongo ?? new MongoClient(uri, { maxPoolSize: 10 }).connect();
g._mongo = client;

export async function getDb(): Promise<Db> {
  const db = (await client).db(process.env.MONGODB_DB || "perpeye");
  if (!g._indexes) g._indexes = ensureIndexes(db);
  await g._indexes;
  return db;
}

export type PlayerDoc = {
  _id: import("mongodb").ObjectId;
  email: string;
  username: string | null;
  avatar: number | null;
  xFollowed: boolean;
  points: number; // cumulative, never resets: game resumes from here
  level: number;
  attempts: number;
  pointsUpdatedAt: Date;
  createdAt: Date;
  lastSeenAt: Date;
  lastLoginAt?: Date;
};

export type RunDoc = {
  _id: import("mongodb").ObjectId;
  playerId: import("mongodb").ObjectId;
  startedAt: Date;
  status: "started" | "submitted";
  submittedAt?: Date;
  gained?: number;
};

async function ensureIndexes(db: Db) {
  await Promise.all([
    db.collection("players").createIndex({ email: 1 }, { unique: true }),
    db.collection("players").createIndex(
      { username: 1 },
      { unique: true, partialFilterExpression: { username: { $type: "string" } } }
    ),
    // leaderboard ordering: highest points first, earliest to reach wins ties
    db.collection("players").createIndex({ points: -1, pointsUpdatedAt: 1 }),
    db.collection("runs").createIndex({ playerId: 1, startedAt: -1 }),
    db.collection("runs").createIndex({ startedAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 7 }),
    db.collection("otps").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection("otps").createIndex({ email: 1 }, { unique: true }),
    db.collection("ratelimits").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);
}
