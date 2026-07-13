import mongoose from "mongoose";

mongoose.set("bufferCommands", false);

export async function connectDatabase() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is required");
  }

  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  console.log("MongoDB connected");
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}
