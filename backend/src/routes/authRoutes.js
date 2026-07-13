import bcrypt from "bcryptjs";
import express from "express";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";
import {
  COOKIE_NAME,
  publicUser,
  setAuthCookie,
  signToken,
} from "../utils/auth.js";

const router = express.Router();

function normalizePhone(phone = "") {
  return String(phone).replace(/\D/g, "");
}

router.post("/register", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const phone = normalizePhone(req.body.phone);
    const password = String(req.body.password || "");

    if (name.length < 2) {
      return res.status(400).json({ message: "Name must be at least 2 characters" });
    }
    if (!/^03\d{9}$/.test(phone)) {
      return res.status(400).json({ message: "Enter a valid Pakistani mobile number" });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }
    if (phone === normalizePhone(process.env.ADMIN_PHONE)) {
      return res.status(403).json({ message: "This phone number is reserved" });
    }

    const user = await User.create({
      name,
      phone,
      password: await bcrypt.hash(password, 12),
      role: "customer",
    });

    setAuthCookie(res, signToken(user));
    res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.post("/login", async (req, res) => {
  const phone = normalizePhone(req.body.phone);
  const password = String(req.body.password || "");
  const user = await User.findOne({ phone }).select("+password");

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid phone number or password" });
  }
  if (user.role === "admin") {
    return res.status(403).json({
      message: "Admin accounts must use the Admin Login page",
    });
  }

  setAuthCookie(res, signToken(user));
  res.json({ user: publicUser(user) });
});

router.post("/admin-login", async (req, res) => {
  const phone = normalizePhone(req.body.phone);
  const password = String(req.body.password || "");
  const user = await User.findOne({ phone, role: "admin" }).select("+password");

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid admin credentials" });
  }

  setAuthCookie(res, signToken(user));
  res.json({ user: publicUser(user) });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

router.post("/logout", (req, res) => {
  res.clearCookie(COOKIE_NAME);
  res.json({ message: "Logged out" });
});

export default router;
