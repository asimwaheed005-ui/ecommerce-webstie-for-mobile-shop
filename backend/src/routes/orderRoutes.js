import express from "express";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import Mobile from "../models/Mobile.js";
import Order from "../models/Order.js";

const router = express.Router();

const paymentLabels = {
  bank_transfer: "Bank Transfer",
  easypaisa_jazzcash: "Easypaisa / JazzCash",
  cash: "Hand to Hand Cash",
};
const orderStatuses = [
  "whatsapp_pending",
  "customer_confirmed",
  "admin_approved",
  "confirmed",
  "ready_for_pickup",
  "completed",
  "cancelled",
];

const orderStatusLabels = {
  whatsapp_pending: "Customer Approval Pending",
  customer_confirmed: "Customer Confirmed",
  admin_approved: "Admin Approved",
  confirmed: "Confirmed",
  ready_for_pickup: "Ready for Pickup",
  completed: "Completed",
  cancelled: "Cancelled",
};

function orderJson(order) {
  return {
    _id: order._id,
    customer: order.customer,
    items: order.items,
    total: order.total,
    paymentMethod: order.paymentMethod,
    paymentLabel: paymentLabels[order.paymentMethod],
    status: order.status,
    statusLabel: orderStatusLabels[order.status],
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

function formatPrice(price) {
  return `${Number(price).toLocaleString("en-PK")} PKR`;
}

function buildWhatsappMessage({ items, total, paymentMethod }) {
  return `Assalamualaikum, I want to purchase:\n\n${items
    .map(
      (item) =>
        `Mobile: ${item.brand} ${item.name}\nStorage: ${item.storage}\n${item.batteryHealth ? `Battery Health: ${item.batteryHealth}` : `RAM: ${item.ram}`}\nPrice: ${formatPrice(item.price)}`,
    )
    .join("\n\n")}\n\nTotal: ${formatPrice(total)}\nPayment Method: ${
    paymentLabels[paymentMethod]
  }\nOrder Status: Customer Approval Pending`;
}

router.post("/", requireAuth, async (req, res) => {
  if (req.user.role !== "customer") {
    return res.status(403).json({ message: "Only customers can place orders" });
  }

  const mobileIds = Array.isArray(req.body.mobileIds) ? req.body.mobileIds : [];
  const paymentMethod = String(req.body.paymentMethod || "");

  if (!paymentLabels[paymentMethod]) {
    return res.status(400).json({ message: "Select a valid payment method" });
  }
  if (!mobileIds.length) {
    return res.status(400).json({ message: "Cart is empty" });
  }

  const mobiles = await Mobile.find({
    _id: { $in: mobileIds },
    status: "in_stock",
  });

  if (mobiles.length !== mobileIds.length) {
    return res.status(400).json({
      message: "Some selected mobiles are no longer available",
    });
  }

  const items = mobiles.map((mobile) => ({
    mobile: mobile._id,
    name: mobile.name,
    brand: mobile.brand,
    price: mobile.price,
    storage: mobile.storage,
    ram: mobile.ram,
    batteryHealth: mobile.batteryHealth,
  }));
  const total = items.reduce((sum, item) => sum + item.price, 0);
  const order = await Order.create({
    customer: req.user._id,
    items,
    total,
    paymentMethod,
  });

  res.status(201).json({
    orderId: order._id,
    paymentMethod,
    status: order.status,
    statusLabel: orderStatusLabels[order.status],
    message: buildWhatsappMessage({ items, total, paymentMethod }),
  });
});

router.get("/my", requireAuth, async (req, res) => {
  if (req.user.role !== "customer") {
    return res.status(403).json({ message: "Only customers can view their orders" });
  }

  const orders = await Order.find({ customer: req.user._id })
    .sort({ createdAt: -1 })
    .limit(20);

  res.json({
    orders: orders.map(orderJson),
  });
});

router.get("/", requireAuth, requireAdmin, async (req, res) => {
  const orders = await Order.find()
    .populate("customer", "name phone")
    .sort({ createdAt: -1 })
    .limit(50);

  res.json({
    orders: orders.map(orderJson),
  });
});

router.patch("/:id/status", requireAuth, requireAdmin, async (req, res) => {
  const status = String(req.body.status || "");
  if (!orderStatuses.includes(status)) {
    return res.status(400).json({ message: "Select a valid order status" });
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true },
  ).populate("customer", "name phone");

  if (!order) return res.status(404).json({ message: "Order not found" });
  if (["admin_approved", "confirmed", "ready_for_pickup", "completed"].includes(status)) {
    await Promise.all(
      order.items.map((item) =>
        Mobile.findByIdAndUpdate(item.mobile, {
          status: "sold_out",
          sellingPrice: item.price,
          soldAt: new Date(),
        }),
      ),
    );
  }

  res.json({ order: orderJson(order) });
});

router.patch("/:id/customer-confirm", requireAuth, async (req, res) => {
  if (req.user.role !== "customer") {
    return res.status(403).json({ message: "Only customers can confirm orders" });
  }

  const order = await Order.findOne({ _id: req.params.id, customer: req.user._id });
  if (!order) return res.status(404).json({ message: "Order not found" });
  if (order.status !== "whatsapp_pending") {
    return res.status(400).json({ message: "Only pending orders can be confirmed" });
  }

  order.status = "customer_confirmed";
  await order.save();

  res.json({ order: orderJson(order) });
});

router.patch("/:id/customer-cancel", requireAuth, async (req, res) => {
  if (req.user.role !== "customer") {
    return res.status(403).json({ message: "Only customers can cancel orders" });
  }

  const order = await Order.findOne({ _id: req.params.id, customer: req.user._id });
  if (!order) return res.status(404).json({ message: "Order not found" });
  if (!["whatsapp_pending", "customer_confirmed"].includes(order.status)) {
    return res.status(400).json({ message: "This order can no longer be cancelled by customer" });
  }

  order.status = "cancelled";
  await order.save();

  res.json({ order: orderJson(order) });
});

export default router;
