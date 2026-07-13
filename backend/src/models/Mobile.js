import mongoose from "mongoose";

const mobileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, trim: true },
    brand: { type: String, required: true, trim: true, maxlength: 60 },
    price: { type: Number, required: true, min: 0 },
    purchasePrice: { type: Number, min: 0, default: 0 },
    sellingPrice: { type: Number, min: 0, default: 0 },
    soldAt: { type: Date, default: null },
    storage: { type: String, required: true, trim: true, maxlength: 40 },
    ram: { type: String, trim: true, maxlength: 40, default: "" },
    batteryHealth: { type: String, trim: true, maxlength: 40, default: "" },
    color: { type: String, trim: true, maxlength: 40, default: "" },
    ptaStatus: {
      type: String,
      enum: ["approved", "non_pta", "cpid", "patched", "gevey", "unknown"],
      default: "unknown",
    },
    warranty: { type: String, trim: true, maxlength: 80, default: "" },
    accessories: { type: String, trim: true, maxlength: 160, default: "" },
    conditionNotes: { type: String, trim: true, maxlength: 500, default: "" },
    featured: { type: Boolean, default: false },
    discountPercent: { type: Number, min: 0, max: 95, default: 0 },
    condition: {
      type: String,
      required: true,
      enum: ["new", "used", "open_box"],
    },
    status: {
      type: String,
      enum: ["in_stock", "sold_out"],
      default: "in_stock",
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (images) => images.length <= 8,
        message: "A mobile can have at most 8 images",
      },
    },
  },
  { timestamps: true },
);

mobileSchema.index({ name: "text", brand: "text", storage: "text" });

export default mongoose.models.Mobile || mongoose.model("Mobile", mobileSchema);
