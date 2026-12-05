if (typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile();
  } catch {
    // .env file optional when variables are set in the environment
  }
}

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "../src/models/User";

async function main() {
  const uri = process.env.DATABASE_URL || process.env.MONGODB_URI;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const configuredUsername = process.env.ADMIN_USERNAME?.trim().toLowerCase();

  if (!uri) throw new Error("DATABASE_URL is required.");
  if (!email) throw new Error("ADMIN_EMAIL is required.");
  if (!password || password.length < 12) {
    throw new Error("ADMIN_PASSWORD is required and must be at least 12 characters.");
  }

  await mongoose.connect(uri, { dbName: "world-spend" });
  console.log("Connected to the world-spend database.");

  const existing = await User.findOne({ email });
  const baseUsername =
    configuredUsername ||
    email.split("@")[0].replace(/[^a-z0-9_]/g, "_").slice(0, 24) ||
    "worldspend_admin";

  let username = existing?.username || baseUsername;
  if (!existing) {
    const usernameOwner = await User.findOne({ username });
    if (usernameOwner) {
      throw new Error(
        `Username "${username}" is already taken. Set a unique ADMIN_USERNAME in Render and redeploy.`
      );
    }
  }

  const passwordHash = await bcrypt.hash(password, 12);
  if (existing) {
    existing.username = username;
    existing.passwordHash = passwordHash;
    existing.role = "admin";
    existing.isVerified = true;
    existing.isSuspended = false;
    existing.isDemo = false;
    await existing.save();
    console.log(`Updated administrator account for ${email}.`);
  } else {
    await User.create({
      username,
      email,
      passwordHash,
      countryCode: "IN",
      role: "admin",
      isVerified: true,
      isSuspended: false,
      isDemo: false,
    });
    console.log(`Created administrator account for ${email}.`);
  }

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error("Admin setup failed:", error instanceof Error ? error.message : error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
