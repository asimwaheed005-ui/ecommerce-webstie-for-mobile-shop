import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    mobile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Mobile",
      required: true,
    },
    name: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    storage: { type: String, required: true, trim: true },
    ram: { type: String, trim: true, default: "" },
    batteryHealth: { type: String, trim: true, default: "" },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: "Order must include at least one mobile",
      },
    },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      required: true,
      enum: ["bank_transfer", "easypaisa_jazzcash", "cash"],
    },
    status: {
      type: String,
      enum: [
        "whatsapp_pending",
        "customer_confirmed",
        "admin_approved",
        "confirmed",
        "ready_for_pickup",
        "completed",
        "cancelled",
      ],
      default: "whatsapp_pending",
    },
  },
  { timestamps: true },
);

export default mongoose.models.Order || mongoose.model("Order", orderSchema);
