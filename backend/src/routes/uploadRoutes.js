import fs from "fs";
import path from "path";
import express from "express";
import multer from "multer";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

const router = express.Router();
const uploadDir = path.resolve("uploads", "images");

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination(req, file, callback) {
    callback(null, uploadDir);
  },
  filename(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();
    const safeName = path
      .basename(file.originalname, extension)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40);
    callback(null, `${Date.now()}-${safeName || "mobile"}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 8,
  },
  fileFilter(req, file, callback) {
    if (!/^image\/(jpeg|png|webp|gif)$/i.test(file.mimetype)) {
      return callback(new Error("Only JPEG, PNG, WEBP, and GIF images are allowed"));
    }
    callback(null, true);
  },
});

router.post(
  "/images",
  requireAuth,
  requireAdmin,
  upload.array("images", 8),
  (req, res) => {
    const images = req.files.map((file) => `/uploads/images/${file.filename}`);
    res.status(201).json({ images });
  },
);

export default router;
