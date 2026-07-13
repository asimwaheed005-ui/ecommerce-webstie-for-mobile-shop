"use client";

import Link from "next/link";
import { CreditCard, Eye, MessageCircle, ShoppingBag } from "lucide-react";
import { useState } from "react";
import PaymentInstructionsModal from "@/components/PaymentInstructionsModal";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import {
  formatPrice,
  mobileWhatsAppMessage,
  whatsappUrl,
} from "@/lib/api";
import { mobileSpecText } from "@/lib/mobileSpecs";

const fallback =
  "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80";

export default function MobileCard({ mobile }) {
  const productHref = `/mobiles/${mobile.slug || mobile._id}`;
  const [showPayment, setShowPayment] = useState(false);
  const [hoverDirection, setHoverDirection] = useState("right");
  const { user } = useAuth();
  const { addItem, items } = useCart();
  const inCart = items.some((item) => item._id === mobile._id);
  const soldOut = mobile.status === "sold_out";
  const canUseCart = user?.role === "customer" && !soldOut;
  const isNew = mobile.condition === "new";

  const cartTitle = soldOut
    ? "Sold out"
    : user?.role !== "customer"
      ? "Customer login required"
      : inCart
        ? "Already in cart"
        : "Add to cart";

  function updateHoverDirection(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const distances = {
      top: y,
      right: rect.width - x,
      bottom: rect.height - y,
      left: x,
    };
    const direction = Object.entries(distances).reduce((closest, current) =>
      current[1] < closest[1] ? current : closest
    )[0];

    setHoverDirection(direction);
  }

  return (
    <article className="card product-card group overflow-hidden">
      <PaymentInstructionsModal
        mobile={showPayment ? mobile : null}
        onClose={() => setShowPayment(false)}
      />
      <Link
        href={productHref}
        className="product-media relative block aspect-[4/3] overflow-hidden"
        data-hover-dir={hoverDirection}
        onPointerEnter={updateHoverDirection}
      >
        <img
          src={mobile.images[0] || fallback}
          alt={`${mobile.name} available at TechCapital mobile shop in G-11 Islamabad`}
          className="phone-image product-hover-image h-full w-full"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span className={`badge ${soldOut ? "badge-danger" : ""}`}>
          {soldOut ? "Sold out" : "In stock"}
          </span>
          {isNew && !soldOut && <span className="badge badge-success">New</span>}
          {mobile.featured && !soldOut && <span className="badge">Featured</span>}
        </div>
      </Link>

      <div className="p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold uppercase tracking-wider text-gold">
            {mobile.brand}
          </p>
          {!soldOut && <span className="payment-strip">Payment ready</span>}
        </div>
        <Link
          href={productHref}
          className="line-clamp-2 text-xl font-bold hover:text-gold"
        >
          {mobile.name}
        </Link>
        <p className="mt-2 muted">{mobileSpecText(mobile)}</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {mobile.ptaStatus && mobile.ptaStatus !== "unknown" && <span className="rounded-full border border-gold/25 bg-gold/10 px-2.5 py-1 font-bold text-gold">{mobile.ptaStatus.replace("_", "-").toUpperCase()}</span>}
          {mobile.warranty && <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 muted">{mobile.warranty}</span>}
        </div>
        <p className="mt-4 text-2xl font-black">{formatPrice(mobile.price)}</p>

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Link
            href={productHref}
            className="btn-secondary text-sm"
          >
            <Eye size={17} /> View Details
          </Link>
          <button
            onClick={() => {
              if (!inCart) addItem(mobile);
              setShowPayment(true);
            }}
            disabled={!canUseCart}
            className="btn-secondary text-sm"
            title={cartTitle}
          >
            <ShoppingBag size={17} /> {inCart ? "View Cart" : "Add to Cart"}
          </button>
          <a
            href={whatsappUrl(mobileWhatsAppMessage(mobile))}
            target="_blank"
            rel="noreferrer"
            className="btn-primary col-span-2 text-sm"
          >
            {soldOut ? <MessageCircle size={18} /> : <CreditCard size={18} />}
            {soldOut ? "Ask Availability on WhatsApp" : "Chat on WhatsApp"}
          </a>
        </div>
      </div>
    </article>
  );
}
