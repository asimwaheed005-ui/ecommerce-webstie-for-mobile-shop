"use client";

import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  Edit3,
  Package,
  PackageCheck,
  PackageX,
  Plus,
  ReceiptText,
  Search,
  ShieldCheck,
  Trash2,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import AdminGuard from "@/components/AdminGuard";
import { api, formatPrice } from "@/lib/api";
import { mobileSpecText } from "@/lib/mobileSpecs";

const fallback =
  "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=300&q=70";
const orderStatuses = [
  ["whatsapp_pending", "Customer Approval Pending"],
  ["customer_confirmed", "Customer Confirmed"],
  ["admin_approved", "Admin Approved"],
  ["confirmed", "Confirmed"],
  ["ready_for_pickup", "Ready for Pickup"],
  ["completed", "Completed"],
  ["cancelled", "Cancelled"],
];

export default function AdminDashboard() {
  const [mobiles, setMobiles] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    try {
      setError("");
      const data = await api("/mobiles");
      setMobiles(data.mobiles);
      const orderData = await api("/orders");
      setOrders(orderData.orders);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(mobile) {
    const nextStatus = mobile.status === "in_stock" ? "sold_out" : "in_stock";
    let sellingPrice = mobile.sellingPrice || mobile.price || 0;

    if (nextStatus === "sold_out") {
      const input = window.prompt("Enter final selling price (PKR)", String(sellingPrice));
      if (input === null) return;
      sellingPrice = Number(input);
      if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
        setError("Selling price must be a valid positive number");
        return;
      }
    }

    setBusyId(mobile._id);
    setError("");

    try {
      await api(`/mobiles/${mobile._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus, sellingPrice }),
      });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  async function remove(mobile) {
    if (!window.confirm(`Delete ${mobile.name}? This cannot be undone.`)) return;

    setBusyId(mobile._id);
    setError("");
    try {
      await api(`/mobiles/${mobile._id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  async function updateOrderStatus(orderId, status) {
    setBusyId(orderId);
    setError("");
    try {
      await api(`/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  const inStock = mobiles.filter((mobile) => mobile.status === "in_stock").length;
  const soldOut = mobiles.length - inStock;
  const inventoryValue = mobiles
    .filter((mobile) => mobile.status === "in_stock")
    .reduce((sum, mobile) => sum + mobile.price, 0);
  const orderValue = orders.reduce((sum, order) => sum + order.total, 0);
  const waitingAdminApproval = orders.filter((order) => order.status === "customer_confirmed").length;
  const filteredMobiles = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return mobiles;
    return mobiles.filter((mobile) =>
      [mobile.name, mobile.brand, mobile.storage, mobileSpecText(mobile)]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [mobiles, query]);

  const stats = [
    ["Inventory value", formatPrice(inventoryValue), TrendingUp, "Live in-stock retail value"],
    ["Total mobiles", mobiles.length, Package, "Complete catalog records"],
    ["Ready to sell", inStock, PackageCheck, "Currently in stock"],
    ["Order requests", orders.length, ReceiptText, `${formatPrice(orderValue)} requested`],
    ["Need approval", waitingAdminApproval, PackageX, "Customer-confirmed orders"],
  ];

  return (
    <AdminGuard>
      <div className="shell py-10">
        <section className="relative overflow-hidden rounded-2xl border border-gold/20 bg-black/40 p-6 shadow-2xl shadow-black/30 sm:p-8">
          <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-gold/20 blur-3xl" />
          <div className="relative flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/10 px-4 py-2 text-sm font-black text-gold">
                <ShieldCheck size={16} /> Admin Command Center
              </div>
              <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-6xl">
                TechCapital operations dashboard
              </h1>
              <p className="mt-4 max-w-2xl muted">
                Monitor inventory, order requests, stock status, and quick actions from one professional control room.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link className="btn-primary" href="/admin/mobiles/new">
                <Plus size={18} /> Add mobile
              </Link>
              <Link className="btn-secondary" href="/admin/accounts">
                <Calculator size={18} /> Accounts sheet
              </Link>
              <Link className="btn-secondary" href="/mobiles" target="_blank">
                View shop <ArrowUpRight size={18} />
              </Link>
            </div>
          </div>
        </section>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {stats.map(([label, value, Icon, helper]) => (
            <div key={label} className="admin-stat-card card p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="min-w-0 text-sm font-bold muted">{label}</p>
                <span className="admin-stat-icon">
                  <Icon size={22} />
                </span>
              </div>
              <p className="admin-stat-value mt-3 font-black">{value}</p>
              <p className="mt-4 text-xs muted">{helper}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
          <section className="card p-4 sm:p-6">
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)] md:items-end">
              <div className="min-w-0">
                <p className="eyebrow">Inventory control</p>
                <h2 className="mt-2 text-2xl font-black">Product catalog</h2>
                <p className="mt-2 text-sm muted">
                  {filteredMobiles.length} of {mobiles.length} product{mobiles.length === 1 ? "" : "s"} shown
                </p>
              </div>
              <label className="search-control admin-search">
                <Search className="search-control-icon" size={18} />
                <input
                  className="search-control-input"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by name, brand, storage..."
                  aria-label="Search inventory"
                />
                {query && (
                  <button type="button" className="admin-search-clear" onClick={() => setQuery("")}>
                    Clear
                  </button>
                )}
              </label>
            </div>

            {error && <p className="mt-5 rounded-xl bg-red-500/10 p-4 text-red-300">{error}</p>}

            <div className="mt-5 grid gap-3">
              {filteredMobiles.map((mobile) => {
                const isSoldOut = mobile.status === "sold_out";
                const busy = busyId === mobile._id;

                return (
                  <div key={mobile._id} className="rounded-xl border border-white/10 bg-black/25 p-4">
                    <div className="grid gap-4 lg:grid-cols-[72px_minmax(0,1fr)_minmax(15rem,18rem)] lg:items-center">
                      <div className="flex items-center gap-4 lg:block">
                        <img src={mobile.images[0] || fallback} alt={mobile.name} className="phone-image size-16 rounded-xl" />
                        <div className="min-w-0 lg:hidden">
                          <p className="break-words font-black">{mobile.name}</p>
                          <p className="mt-1 text-sm muted">{mobile.brand}</p>
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="hidden lg:block">
                          <p className="break-words font-black">{mobile.name}</p>
                          <p className="mt-1 text-sm muted">{mobile.brand} - {mobileSpecText(mobile)}</p>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <span className={`badge ${isSoldOut ? "badge-danger" : ""}`}>
                            {isSoldOut ? "Sold out" : "In stock"}
                          </span>
                          {mobile.featured && <span className="badge">Featured</span>}
                          {mobile.ptaStatus && mobile.ptaStatus !== "unknown" && (
                            <span className="badge badge-info">{mobile.ptaStatus.replace("_", "-")}</span>
                          )}
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center lg:grid-cols-1">
                        <div className="sm:text-right">
                          <p className="text-xs uppercase tracking-wider muted">Price</p>
                          <p className="font-black text-gold">{formatPrice(mobile.price)}</p>
                        </div>
                        <div className="admin-product-actions">
                          <Link href={`/admin/mobiles/${mobile._id}/edit`} className="btn-secondary admin-action-btn">
                            <Edit3 size={15} /> Edit
                          </Link>
                          <button onClick={() => setStatus(mobile)} disabled={busy} className="btn-secondary admin-action-btn">
                            {isSoldOut ? "In Stock" : "Sold"}
                          </button>
                          <button
                            type="button"
                            onClick={() => remove(mobile)}
                            disabled={busy}
                            className="btn-danger admin-action-btn"
                          >
                            <Trash2 size={15} />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                    <p className="mt-3 text-sm muted lg:hidden">{mobileSpecText(mobile)}</p>
                  </div>
                );
              })}
              {!filteredMobiles.length && (
                <p className="rounded-xl border border-white/10 bg-black/20 py-14 text-center muted">No inventory matches your search.</p>
              )}
            </div>
          </section>

          <aside className="grid h-fit gap-6">
            <section className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="eyebrow">Order desk</p>
                  <h2 className="mt-2 text-2xl font-black">Latest requests</h2>
                </div>
                <Activity className="text-gold" />
              </div>
              <div className="mt-5 grid gap-3">
                {orders.slice(0, 8).map((order) => {
                  const waitingCustomer = order.status === "whatsapp_pending";
                  const waitingAdmin = order.status === "customer_confirmed";
                  const approved = ["admin_approved", "confirmed"].includes(order.status);
                  const ready = order.status === "ready_for_pickup";
                  const finished = ["completed", "cancelled"].includes(order.status);

                  return (
                  <div key={order._id} className={`rounded-xl border p-4 ${waitingAdmin ? "border-gold/45 bg-gold/10" : "border-white/10 bg-black/25"}`}>
                    <div className="flex justify-between gap-3">
                      <div>
                        <p className="font-black">{order.customer?.name || "Customer"}</p>
                        <p className="mt-1 text-sm muted">{order.customer?.phone || "No phone"}</p>
                        <p className="mt-1 text-xs muted">Order #{order._id.slice(-6).toUpperCase()}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-gold">{formatPrice(order.total)}</p>
                        <p className="text-xs muted">{order.paymentLabel}</p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm muted">{order.items.map((item) => item.name).join(", ")}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className={`badge w-fit ${order.status === "cancelled" ? "badge-danger" : ""}`}>
                        {order.statusLabel || order.status.replace("_", " ")}
                      </span>
                      {waitingCustomer && <span className="text-xs font-bold text-zinc-300">Waiting for customer approval</span>}
                      {waitingAdmin && <span className="text-xs font-bold text-gold">Ready for admin approval</span>}
                    </div>
                    <div className="mt-3 grid gap-2">
                      <div className="grid gap-2 sm:grid-cols-2">
                        {waitingAdmin && (
                          <button
                            type="button"
                            disabled={busyId === order._id}
                            onClick={() => updateOrderStatus(order._id, "admin_approved")}
                            className="btn-primary px-3 py-2 text-sm"
                          >
                            <CheckCircle2 size={16} /> Approve
                          </button>
                        )}
                        {approved && (
                          <button
                            type="button"
                            disabled={busyId === order._id}
                            onClick={() => updateOrderStatus(order._id, "ready_for_pickup")}
                            className="btn-primary px-3 py-2 text-sm"
                          >
                            <PackageCheck size={16} /> Mark ready
                          </button>
                        )}
                        {ready && (
                          <button
                            type="button"
                            disabled={busyId === order._id}
                            onClick={() => updateOrderStatus(order._id, "completed")}
                            className="btn-primary px-3 py-2 text-sm"
                          >
                            <CheckCircle2 size={16} /> Complete
                          </button>
                        )}
                        {!finished && (
                          <button
                            type="button"
                            disabled={busyId === order._id}
                            onClick={() => updateOrderStatus(order._id, "cancelled")}
                            className="btn-secondary px-3 py-2 text-sm"
                          >
                            <XCircle size={16} /> Cancel
                          </button>
                        )}
                      </div>
                      <select
                        className="field py-2 text-sm"
                        value={order.status}
                        disabled={busyId === order._id}
                        onChange={(event) => updateOrderStatus(order._id, event.target.value)}
                        aria-label="Update order status"
                      >
                        {orderStatuses.map(([value, label]) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  );
                })}
                {!orders.length && <p className="rounded-xl border border-white/10 bg-black/20 p-8 text-center muted">No order requests yet.</p>}
              </div>
            </section>

            <section className="card p-6">
              <p className="eyebrow">Stock health</p>
              <h2 className="mt-2 text-2xl font-black">Availability mix</h2>
              <div className="mt-5 grid gap-3">
                <div className="flex justify-between rounded-xl bg-white/5 p-4">
                  <span className="muted">In stock</span>
                  <strong className="text-gold">{inStock}</strong>
                </div>
                <div className="flex justify-between rounded-xl bg-white/5 p-4">
                  <span className="muted">Sold out</span>
                  <strong>{soldOut}</strong>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </AdminGuard>
  );
}
