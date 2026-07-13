"use client";

import Link from "next/link";
import { CheckCircle2, CreditCard, HandCoins, Landmark, MessageCircle, PackageCheck, Trash2, Wallet } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { api, formatPrice, paymentMethods, whatsappUrl } from "@/lib/api";
import { mobileSpecText } from "@/lib/mobileSpecs";

const paymentIcons = {
  bank_transfer: Landmark,
  easypaisa_jazzcash: Wallet,
  cash: HandCoins,
};

export default function CartPage() {
  const { user, loading } = useAuth();
  const { items, removeItem, clear } = useCart();
  const [paymentMethod, setPaymentMethod] = useState(paymentMethods[0].id);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orderResult, setOrderResult] = useState(null);

  if (loading) return <div className="shell py-20 text-center muted">Loading cart...</div>;
  if (!user || user.role !== "customer") return <div className="shell py-20 text-center"><h1 className="text-3xl font-black">Customer login required</h1><Link className="btn-primary mt-6" href="/login">Login</Link></div>;

  const total = items.reduce((sum, item) => sum + item.price, 0);
  const selectedPayment = paymentMethods.find((method) => method.id === paymentMethod);

  async function placeOrder() {
    setError("");
    setSubmitting(true);
    try {
      const data = await api("/orders", {
        method: "POST",
        body: JSON.stringify({
          mobileIds: items.map((item) => item._id),
          paymentMethod,
        }),
      });
      setOrderResult(data);
      clear();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmOrder() {
    const orderId = orderResult?.orderId || orderResult?._id;
    if (!orderId) return;

    setError("");
    setSubmitting(true);
    try {
      const data = await api(`/orders/${orderId}/customer-confirm`, {
        method: "PATCH",
      });
      setOrderResult((current) => ({ ...current, ...data.order, orderId: data.order._id }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="shell py-14">
      <p className="eyebrow">Your selection</p><h1 className="section-title mt-2">Cart</h1>
      {orderResult && (
        <div className="card mt-8 border-gold/40 p-6">
          <div className="flex items-start gap-4">
            <CheckCircle2 className="mt-1 shrink-0 text-gold" size={34} />
            <div>
              <p className="eyebrow">Order placed</p>
              <h2 className="mt-2 text-2xl font-black">Your order is saved for approval.</h2>
              <p className="mt-2 muted">Order ID: <span className="font-bold text-white">{orderResult.orderId || orderResult._id}</span></p>
              <p className="mt-2 muted">Status: <span className="font-bold text-gold">{orderResult.statusLabel || "Customer Approval Pending"}</span></p>
              <div className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
                <div className="rounded-lg border border-gold/30 bg-gold/10 p-3">
                  <p className="font-black text-white">1. Placed</p>
                  <p className="mt-1 muted">Order saved in your account.</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 p-3">
                  <p className="font-black text-white">2. Customer confirms</p>
                  <p className="mt-1 muted">Approve your order request below.</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 p-3">
                  <p className="font-black text-white">3. Admin approves</p>
                  <p className="mt-1 muted">Shop confirms stock and pickup/payment.</p>
                </div>
              </div>
              <p className="mt-4 muted">TechCapital will confirm availability, price, and payment details before final delivery or pickup.</p>
              {error && <p className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
              <div className="mt-5 flex flex-wrap gap-3">
                {orderResult.status === "whatsapp_pending" && (
                  <button type="button" onClick={confirmOrder} disabled={submitting} className="btn-primary">
                    <PackageCheck size={18} /> {submitting ? "Confirming..." : "Confirm my order"}
                  </button>
                )}
                <a href={whatsappUrl(orderResult.message)} target="_blank" rel="noreferrer" className="btn-primary">
                  <MessageCircle size={18} /> Send order on WhatsApp
                </a>
                <Link href="/mobiles" className="btn-secondary">Continue shopping</Link>
              </div>
            </div>
          </div>
        </div>
      )}
      {!items.length && !orderResult ? <div className="card mt-8 py-20 text-center"><p className="muted">Your cart is empty.</p><Link href="/mobiles" className="btn-primary mt-5">Browse mobiles</Link></div> : null}
      {items.length ? (
        <div className="mt-8 grid min-w-0 gap-7 lg:grid-cols-[minmax(0,1fr)_350px]">
          <div className="grid gap-3">{items.map((item) => <div key={item._id} className="card flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap"><img src={item.images[0] || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=300&q=70"} alt={item.name} className="phone-image size-24 rounded-xl" /><div className="min-w-0 flex-1"><p className="text-sm text-gold">{item.brand}</p><h2 className="break-words text-lg font-bold">{item.name}</h2><p className="muted">{mobileSpecText(item)}</p></div><div className="ml-auto text-right"><p className="font-black">{formatPrice(item.price)}</p><button onClick={() => removeItem(item._id)} className="mt-3 text-red-300"><Trash2 size={18} /></button></div></div>)}</div>
          <aside className="card h-fit p-6">
            <div className="flex items-center gap-2">
              <CreditCard className="text-gold" size={22} />
              <h2 className="text-xl font-black">Summary</h2>
            </div>
            <div className="my-5 flex justify-between border-y border-white/10 py-4"><span className="muted">Estimated total</span><strong>{formatPrice(total)}</strong></div>
            <div>
              <p className="text-sm font-bold">Select payment method</p>
              <div className="mt-3 grid gap-2">
                {paymentMethods.map((method) => {
                  const Icon = paymentIcons[method.id];
                  const active = paymentMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      className={`payment-option ${active ? "payment-option-active" : ""}`}
                    >
                      <Icon size={18} />
                      <span>{method.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            {selectedPayment && (
              <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-4 text-sm">
                <p className="font-bold text-white">{selectedPayment.details}</p>
                <p className="mt-2 muted">{selectedPayment.instructions}</p>
              </div>
            )}
            <p className="mt-4 text-sm muted">Final availability and price are confirmed by TechCapital on WhatsApp.</p>
            {error && <p className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
            <button onClick={placeOrder} disabled={submitting} className="btn-primary mt-5 w-full"><PackageCheck size={19} /> {submitting ? "Placing order..." : "Place Order"}</button>
            <p className="mt-3 text-center text-xs muted">This saves your order first. WhatsApp is shown after confirmation.</p>
            <button onClick={clear} className="mt-4 w-full text-sm muted">Clear cart</button>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
