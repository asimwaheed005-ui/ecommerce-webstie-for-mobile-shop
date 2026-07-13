import "dotenv/config";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import path from "path";
import { connectDatabase, isDatabaseConnected } from "./config/db.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import User from "./models/User.js";
import authRoutes from "./routes/authRoutes.js";
import mobileRoutes from "./routes/mobileRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";

const app = express();
const port = process.env.PORT || 5001;
const allowedOrigins = String(
  process.env.CLIENT_URLS ||
    process.env.CLIENT_URL ||
    "http://localhost:3001",
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use("/uploads", express.static(path.resolve("uploads")));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    database: isDatabaseConnected() ? "connected" : "disconnected",
  });
});

function requireDatabase(req, res, next) {
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      message:
        "Database is unavailable. Start MongoDB or check MONGODB_URI in backend/.env.",
    });
  }
  next();
}

app.use("/api/auth", requireDatabase, authRoutes);
app.use("/api/mobiles", requireDatabase, mobileRoutes);
app.use("/api/orders", requireDatabase, orderRoutes);
app.use("/api/uploads", requireDatabase, uploadRoutes);
app.use(notFound);
app.use(errorHandler);

async function syncAdmin() {
  const phone = String(process.env.ADMIN_PHONE || "").replace(/\D/g, "");
  const password = String(process.env.ADMIN_PASSWORD || "");

  if (!/^03\d{9}$/.test(phone) || password.length < 8) {
    throw new Error("ADMIN_PHONE and ADMIN_PASSWORD must be valid");
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  await User.findOneAndUpdate(
    { role: "admin" },
    {
      name: "TechCapital Admin",
      phone,
      password: hashedPassword,
      role: "admin",
    },
    { upsert: true, runValidators: true },
  );
}

async function start() {
  app.listen(port, () => {
    console.log(`API running on http://localhost:${port}`);
  });

  try {
    await connectDatabase();
    await syncAdmin();
  } catch (error) {
    console.error("Database startup failed:", error.message);
    console.error(
      "API is running, but database-backed routes will return 503 until MongoDB is available.",
    );
  }
}

start().catch((error) => {
  console.error("Failed to start API:", error.message);
  process.exit(1);
});
