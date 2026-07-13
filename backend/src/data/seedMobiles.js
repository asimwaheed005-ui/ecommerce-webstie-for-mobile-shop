import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import Mobile from "../models/Mobile.js";

const mobiles = [
  {
    name: "iPhone 15 Pro Max",
    brand: "Apple",
    price: 459999,
    storage: "256GB",
    ram: "8GB",
    condition: "new",
    status: "in_stock",
    images: [
      "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=1000&q=85",
    ],
  },
  {
    name: "Samsung Galaxy S24 Ultra",
    brand: "Samsung",
    price: 434999,
    storage: "256GB",
    ram: "12GB",
    condition: "new",
    status: "in_stock",
    images: [
      "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=1000&q=85",
    ],
  },
  {
    name: "OnePlus 12",
    brand: "OnePlus",
    price: 244999,
    storage: "256GB",
    ram: "12GB",
    condition: "new",
    status: "in_stock",
    images: [
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=1000&q=85",
    ],
  },
  {
    name: "Google Pixel 8 Pro",
    brand: "Google",
    price: 239999,
    storage: "128GB",
    ram: "12GB",
    condition: "new",
    status: "sold_out",
    images: [
      "https://images.unsplash.com/photo-1598965402089-897ce52e8355?auto=format&fit=crop&w=1000&q=85",
    ],
  },
  {
    name: "Xiaomi 14",
    brand: "Xiaomi",
    price: 219999,
    storage: "512GB",
    ram: "12GB",
    condition: "new",
    status: "in_stock",
    images: [
      "https://images.unsplash.com/photo-1567581935884-3349723552ca?auto=format&fit=crop&w=1000&q=85",
    ],
  },
  {
    name: "Vivo V30",
    brand: "Vivo",
    price: 139999,
    storage: "256GB",
    ram: "12GB",
    condition: "new",
    status: "in_stock",
    images: [
      "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?auto=format&fit=crop&w=1000&q=85",
    ],
  },
  {
    name: "Oppo Reno 11",
    brand: "Oppo",
    price: 129999,
    storage: "256GB",
    ram: "12GB",
    condition: "new",
    status: "in_stock",
    images: [
      "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=1000&q=85",
    ],
  },
  {
    name: "Infinix Note 40 Pro",
    brand: "Infinix",
    price: 74999,
    storage: "256GB",
    ram: "8GB",
    condition: "new",
    status: "in_stock",
    images: [
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=85",
    ],
  },
];

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function seed() {
  await connectDatabase();

  const result = await Mobile.bulkWrite(
    mobiles.map((mobile) => ({
      updateOne: {
        filter: { name: mobile.name, brand: mobile.brand },
        update: {
          $set: { slug: slugify(mobile.name) },
          $setOnInsert: mobile,
        },
        upsert: true,
      },
    })),
  );

  console.log(
    `Seed complete: ${result.upsertedCount} added, ${mobiles.length - result.upsertedCount} already existed`,
  );
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error("Seed failed:", error.message);
  await mongoose.disconnect();
  process.exit(1);
});
