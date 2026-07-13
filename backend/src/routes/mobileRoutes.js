import express from "express";
import Mobile from "../models/Mobile.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

const router = express.Router();
const allowedConditions = ["new", "used", "open_box"];
const allowedStatuses = ["in_stock", "sold_out"];
const allowedPtaStatuses = ["approved", "non_pta", "cpid", "patched", "gevey", "unknown"];
const allowedBrands = [
  "Samsung",
  "Apple",
  "Infinix",
  "Vivo",
  "Oppo",
  "Xiaomi (Mi / Redmi / Poco)",
  "Tecno",
  "Realme",
  "Nokia",
  "Huawei",
  "Motorola",
  "Itel",
];

function isAppleBrand(brand) {
  return String(brand || "").toLowerCase() === "apple";
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function mobileInput(body) {
  const name = String(body.name || "").trim();
  return {
    name,
    slug: slugify(body.slug || name),
    brand: String(body.brand || "").trim(),
    price: Number(body.price),
    purchasePrice: Number(body.purchasePrice || 0),
    storage: String(body.storage || "").trim(),
    ram: String(body.ram || "").trim(),
    batteryHealth: String(body.batteryHealth || "").trim(),
    color: String(body.color || "").trim(),
    ptaStatus: body.ptaStatus || "unknown",
    warranty: String(body.warranty || "").trim(),
    accessories: String(body.accessories || "").trim(),
    conditionNotes: String(body.conditionNotes || "").trim(),
    featured: Boolean(body.featured),
    discountPercent: Number(body.discountPercent || 0),
    condition: body.condition,
    status: body.status || "in_stock",
    images: Array.isArray(body.images)
      ? body.images.map((image) => String(image).trim()).filter(Boolean)
      : [],
  };
}

function validateMobile(data) {
  if (!data.name || !data.brand || !data.storage) {
    return "Name, brand, and storage are required";
  }
  if (!allowedBrands.includes(data.brand)) {
    return "Select a valid brand";
  }
  if (isAppleBrand(data.brand) && !data.batteryHealth) {
    return "Battery health is required for Apple iPhone";
  }
  if (!isAppleBrand(data.brand) && !data.ram) {
    return "RAM is required for this brand";
  }
  if (!Number.isFinite(data.price) || data.price < 0) {
    return "Price must be a valid positive number";
  }
  if (!Number.isFinite(data.purchasePrice) || data.purchasePrice < 0) {
    return "Purchase price must be a valid positive number";
  }
  if (!Number.isFinite(data.discountPercent) || data.discountPercent < 0 || data.discountPercent > 95) {
    return "Discount must be between 0 and 95 percent";
  }
  if (!allowedConditions.includes(data.condition)) {
    return "Select a valid condition";
  }
  if (!allowedStatuses.includes(data.status)) {
    return "Select a valid stock status";
  }
  if (!allowedPtaStatuses.includes(data.ptaStatus)) {
    return "Select a valid PTA status";
  }
  if (data.images.length > 8) {
    return "A mobile can have at most 8 images";
  }
  if (data.images.some((image) => !/^(https?:\/\/|\/uploads\/)/i.test(image))) {
    return "Images must be uploaded files or valid http/https URLs";
  }
  return null;
}

async function uniqueSlug(baseSlug, currentId = null) {
  const root = baseSlug || "mobile";
  let slug = root;
  let suffix = 2;

  while (await Mobile.exists({ slug, ...(currentId ? { _id: { $ne: currentId } } : {}) })) {
    slug = `${root}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

router.get("/", async (req, res) => {
  const {
    search = "",
    brand = "",
    condition = "",
    status = "",
    minPrice = "",
    maxPrice = "",
    sort = "newest",
  } = req.query;
  const filter = {};

  if (search) {
    const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { name: { $regex: escaped, $options: "i" } },
      { brand: { $regex: escaped, $options: "i" } },
      { storage: { $regex: escaped, $options: "i" } },
    ];
  }
  if (brand) filter.brand = brand;
  if (condition) filter.condition = condition;
  if (status) filter.status = status;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const sortOptions = {
    newest: { createdAt: -1 },
    featured: { featured: -1, createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    name: { name: 1 },
  };
  const mobiles = await Mobile.find(filter).sort(sortOptions[sort] || sortOptions.newest);
  res.json({ mobiles });
});

router.get("/brands", async (req, res) => {
  const brands = await Mobile.distinct("brand");
  res.json({ brands: brands.sort((a, b) => a.localeCompare(b)) });
});

router.get("/:id", async (req, res) => {
  const lookup = /^[0-9a-f]{24}$/i.test(req.params.id)
    ? { _id: req.params.id }
    : { slug: req.params.id };
  const mobile = await Mobile.findOne(lookup);
  if (!mobile) return res.status(404).json({ message: "Mobile not found" });
  res.json({ mobile });
});

router.post("/", requireAuth, requireAdmin, async (req, res) => {
  const data = mobileInput(req.body);
  const error = validateMobile(data);
  if (error) return res.status(400).json({ message: error });
  data.slug = await uniqueSlug(data.slug);

  const mobile = await Mobile.create(data);
  res.status(201).json({ mobile });
});

router.put("/:id", requireAuth, requireAdmin, async (req, res) => {
  const data = mobileInput(req.body);
  const error = validateMobile(data);
  if (error) return res.status(400).json({ message: error });
  data.slug = await uniqueSlug(data.slug, req.params.id);

  const mobile = await Mobile.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });
  if (!mobile) return res.status(404).json({ message: "Mobile not found" });
  res.json({ mobile });
});

router.patch("/:id/status", requireAuth, requireAdmin, async (req, res) => {
  const status = String(req.body.status || "");
  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid stock status" });
  }
  const update = { status };
  if (status === "sold_out") {
    if (req.body.sellingPrice !== undefined && req.body.sellingPrice !== "") {
      const sellingPrice = Number(req.body.sellingPrice);
      if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
        return res.status(400).json({ message: "Selling price must be a valid positive number" });
      }
      update.sellingPrice = sellingPrice;
    }
    update.soldAt = new Date();
  } else {
    update.soldAt = null;
    update.sellingPrice = 0;
  }
  const mobile = await Mobile.findByIdAndUpdate(
    req.params.id,
    update,
    { new: true, runValidators: true },
  );
  if (!mobile) return res.status(404).json({ message: "Mobile not found" });
  res.json({ mobile });
});

router.patch("/:id/finance", requireAuth, requireAdmin, async (req, res) => {
  const update = {};

  if (req.body.purchasePrice !== undefined) {
    const purchasePrice = Number(req.body.purchasePrice || 0);
    if (!Number.isFinite(purchasePrice) || purchasePrice < 0) {
      return res.status(400).json({ message: "Purchase price must be a valid positive number" });
    }
    update.purchasePrice = purchasePrice;
  }

  if (req.body.sellingPrice !== undefined) {
    const sellingPrice = Number(req.body.sellingPrice || 0);
    if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
      return res.status(400).json({ message: "Selling price must be a valid positive number" });
    }
    update.sellingPrice = sellingPrice;
  }

  if (req.body.status !== undefined) {
    const status = String(req.body.status || "");
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid stock status" });
    }
    update.status = status;
    update.soldAt = status === "sold_out" ? new Date() : null;
    if (status === "in_stock") update.sellingPrice = 0;
  }

  const mobile = await Mobile.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true,
  });
  if (!mobile) return res.status(404).json({ message: "Mobile not found" });
  res.json({ mobile });
});

router.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  const mobile = await Mobile.findByIdAndDelete(req.params.id);
  if (!mobile) return res.status(404).json({ message: "Mobile not found" });
  res.json({ message: "Mobile deleted" });
});

export default router;
