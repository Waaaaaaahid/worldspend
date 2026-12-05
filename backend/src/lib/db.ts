import mongoose from "mongoose";

declare global {
  var _mongooseConn: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  } | undefined;
}

const cached = global._mongooseConn ?? { conn: null, promise: null };
global._mongooseConn = cached;

export function isDatabaseConfigured(): boolean {
  const uri = process.env.DATABASE_URL || process.env.MONGODB_URI;
  return Boolean(uri && uri.trim().length > 0 && !uri.includes("username:password@cluster"));
}

export async function connectDB(): Promise<typeof mongoose | null> {
  const uri = process.env.DATABASE_URL || process.env.MONGODB_URI;
  if (!uri || uri.trim().length === 0) {
    return null;
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      dbName: "world-spend",
      bufferCommands: false,
      maxPoolSize: 10,
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    throw err;
  }
}
