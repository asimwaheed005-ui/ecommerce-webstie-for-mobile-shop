"use client";

import Link from "next/link";
import { CheckCircle2, Clock3, CreditCard, LayoutDashboard, PackageCheck, ShoppingBag, Smartphone, XCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { api, formatPrice } from "@/lib/api";
import { mobileSpecText } from "@/lib/mobileSpecs";

export default function CustomerDashboard() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { items } = useCart();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      const data = await api("/orders/my");
      setOrders(data.orders);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    if (!loading && user?.role !== "customer") router.replace("/login");
    if (!loading && user?.role === "customer") loadOrders();
  }, [loadOrders, loading, router, user]);

  async function updateCustomerOrder(orderId, action) {
    setBusyId(orderId);
    setError("");
    try {
      const data = await api(`/orders/${orderId}/${action}`, { method: "PATCH" });
      setOrders((current) =>
        current.map((order) => (order._id === orderId ? data.order : order)),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  if (loading || user?.role !== "customer") {
    return <div className="shell py-24 text-center muted">Preparing your dashboard...</div>;
  }

  const cartTotal = items.reduce((sum, item) => sum + item.price, 0);
  const stats = [
    ["Cart items", items.length, ShoppingBag],
    ["Cart value", formatPrice(cartTotal), CreditCard],
    ["Orders placed", orders.length, PackageCheck],
  ];

  return (
    <div className="shell py-14">
      <section className="relative overflow-hidden rounded-2xl border border-gold/20 bg-black/35 p-6 sm:p-8">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-gold/20 blur-3xl" />
        <p className="eyebrow">Customer dashboard</p>
        <div className="relative mt-3 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="text-4xl font-black sm:text-5xl">Welcome, {user.name}</h1>
            <p className="mt-3 max-w-2xl muted">Track your cart, recent orders, payment instructions, and quick actions from one clean account screen.</p>
          </div>
          <Link href="/mobiles" className="btn-primary"><Smartphone size={18} /> Browse mobiles</Link>
        </div>
      </section>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {stats.map(([label, value, Icon]) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between">
              <p className="font-bold muted">{label}</p>
              <Icon className="text-gold" />
            </div>
            <p className="mt-3 text-3xl font-black">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="card p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow">Recent activity</p>
              <h2 className="mt-2 text-2xl font-black">Your orders</h2>
            </div>
            <Clock3 className="text-gold" />
          </div>
          <div className="mt-5 grid gap-3">
            {orders.map((order) => {
              const pendingCustomer = order.status === "whatsapp_pending";
              const customerConfirmed = order.status === "customer_confirmed";
              const adminApproved = ["admin_approved", "confirmed", "ready_for_pickup", "completed"].includes(order.status);

              return (
              <div key={order._id} className="rounded-xl border border-white/10 bg-black/25 p-4">
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <p className="font-black">Order #{order._id.slice(-6).toUpperCase()}</p>
                    <p className="mt-1 text-sm muted">{order.items.map((item) => item.name).join(", ")}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-gold">{formatPrice(order.total)}</p>
                    <p className="text-sm font-bold text-white">{order.statusLabel || order.status.replace("_", " ")}</p>
                  </div>
                </div>
                <div className="mt-4 grid gap-2 text-xs sm:grid-cols-3">
                  <span className="rounded-lg border border-gold/30 bg-gold/10 p-2 font-bold text-white">Placed</span>
                  <span className={`rounded-lg border p-2 font-bold ${customerConfirmed || adminApproved ? "border-gold/30 bg-gold/10 text-white" : "border-white/10 bg-black/20 muted"}`}>
                    Customer confirmed
                  </span>
                  <span className={`rounded-lg border p-2 font-bold ${adminApproved ? "border-gold/30 bg-gold/10 text-white" : "border-white/10 bg-black/20 muted"}`}>
                    Admin approved
                  </span>
                </div>
                {pendingCustomer && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busyId === order._id}
                      onClick={() => updateCustomerOrder(order._id, "customer-confirm")}
                      className="btn-primary px-3 py-2 text-sm"
                    >
                      <CheckCircle2 size={16} /> Confirm order
                    </button>
                    <button
                      type="button"
                      disabled={busyId === order._id}
                      onClick={() => updateCustomerOrder(order._id, "customer-cancel")}
                      className="btn-secondary px-3 py-2 text-sm"
                    >
                      <XCircle size={16} /> Cancel
                    </button>
                  </div>
                )}
                {customerConfirmed && <p className="mt-3 text-sm muted">Waiting for admin approval. The shop will confirm stock and payment/pickup details.</p>}
              </div>
              );
            })}
            {!orders.length && <p className="rounded-xl border border-white/10 bg-black/20 p-8 text-center muted">No orders yet. Add a mobile to cart and place your first order.</p>}
            {error && <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
          </div>
        </section>

        <aside className="card h-fit p-6">
          <div className="flex items-center gap-2">
            <LayoutDashboard className="text-gold" />
            <h2 className="text-2xl font-black">Current cart</h2>
          </div>
          <div className="mt-5 grid gap-3">
            {items.slice(0, 4).map((item) => (
              <div key={item._id} className="flex gap-3 rounded-xl border border-white/10 bg-black/20 p-3">
                <img src={item.images[0]} alt={item.name} className="phone-image size-16 rounded-lg" />
                <div className="min-w-0">
                  <p className="truncate font-bold">{item.name}</p>
                  <p className="text-sm muted">{mobileSpecText(item)}</p>
                  <p className="text-sm font-black text-gold">{formatPrice(item.price)}</p>
                </div>
              </div>
            ))}
            {!items.length && <p className="rounded-xl border border-white/10 bg-black/20 p-6 text-center muted">Your cart is empty.</p>}
          </div>
          <Link href="/cart" className="btn-primary mt-5 w-full">Open cart</Link>
        </aside>
      </div>
    </div>
  );
}
