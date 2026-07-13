"use client";

import { MessageCircle, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import PaymentInstructionsModal from "@/components/PaymentInstructionsModal";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { absoluteUrl, siteConfig } from "@/lib/site";
import {
  api,
  formatPrice,
  mobileWhatsAppMessage,
  whatsappUrl,
} from "@/lib/api";
import { mobileSpecText, productTrustSpecs } from "@/lib/mobileSpecs";

const fallback = "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=80";

export default function MobileDetailsClient({ id }) {
  const { user } = useAuth();
  const { addItem, items } = useCart();
  const [mobile, setMobile] = useState(null);
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  const [showPayment, setShowPayment] = useState(false);

  useEffect(() => {
    api(`/mobiles/${id}`).then(({ mobile }) => {
      setMobile(mobile);
      setSelected(mobile.images[0] || fallback);
    }).catch((err) => setError(err.message));
  }, [id]);

  if (error) return <div className="shell py-24 text-center text-red-300">{error}</div>;
  if (!mobile) return <div className="shell py-24 text-center muted">Loading mobile...</div>;

  const soldOut = mobile.status === "sold_out";
  const inCart = items.some((item) => item._id === mobile._id);
  const canUseCart = user?.role === "customer" && !soldOut;
  const productUrl = absoluteUrl(`/mobiles/${mobile.slug || mobile._id}`);
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: mobile.name,
    brand: {
      "@type": "Brand",
      name: mobile.brand,
    },
    image: mobile.images?.length ? mobile.images : [fallback],
    description: `${mobile.name} ${mobileSpecText(mobile)} available from TechCapital Mobile Shop in G-11 Islamabad.`,
    sku: mobile.slug || mobile._id,
    url: productUrl,
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: mobile.price,
      availability: soldOut
        ? "https://schema.org/OutOfStock"
        : "https://schema.org/InStock",
      seller: {
        "@type": "MobilePhoneStore",
        name: siteConfig.name,
      },
      url: productUrl,
    },
  };
  const cartTitle = soldOut
    ? "Sold out"
    : user?.role !== "customer"
      ? "Customer login required"
      : inCart
        ? "Already in cart"
        : "Add to cart";

  return (
    <div className="shell grid gap-10 py-14 lg:grid-cols-2">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <PaymentInstructionsModal
        mobile={showPayment ? mobile : null}
        onClose={() => setShowPayment(false)}
      />
      <div>
        <div className="card overflow-hidden"><img src={selected} alt={`${mobile.name} at TechCapital G-11 Islamabad`} className="phone-image aspect-square w-full" /></div>
        {mobile.images.length > 1 && <div className="mt-3 flex gap-3 overflow-auto">{mobile.images.map((image, index) => <button key={image} onClick={() => setSelected(image)} className="size-20 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black/30"><img src={image} alt={`${mobile.name} product photo ${index + 1}`} className="phone-image h-full w-full" /></button>)}</div>}
      </div>
      <div className="lg:py-8">
        <div className="flex flex-wrap gap-2">
          <span className={`badge ${soldOut ? "badge-danger" : ""}`}>{mobile.status.replace("_", " ")}</span>
          {mobile.featured && <span className="badge">Featured</span>}
        </div>
        <p className="eyebrow mt-7">{mobile.brand}</p>
        <h1 className="mt-2 text-4xl font-black sm:text-5xl">{mobile.name}</h1>
        <p className="mt-5 text-3xl font-black text-gold">{formatPrice(mobile.price)}</p>
        <div className="card mt-8 grid grid-cols-2 gap-px overflow-hidden bg-white/10">
          {[...productTrustSpecs(mobile), ["Condition", mobile.condition.replace("_", " ")], ["Status", mobile.status.replace("_", " ")]].map(([label, value]) => (
            <div key={label} className="bg-zinc-950 p-5"><p className="text-xs uppercase tracking-wider muted">{label}</p><p className="mt-1 font-bold capitalize">{value}</p></div>
          ))}
        </div>
        {mobile.conditionNotes && (
          <div className="card mt-5 p-5">
            <p className="text-xs uppercase tracking-wider muted">Condition notes</p>
            <p className="mt-2 leading-7">{mobile.conditionNotes}</p>
          </div>
        )}
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <a href={whatsappUrl(mobileWhatsAppMessage(mobile))} target="_blank" rel="noreferrer" className="btn-primary">
            <MessageCircle size={20} /> {soldOut ? "Ask Availability on WhatsApp" : "Chat on WhatsApp"}
          </a>
          <button
            onClick={() => {
              if (!inCart) addItem(mobile);
              setShowPayment(true);
            }}
            disabled={!canUseCart}
            className="btn-secondary"
            title={cartTitle}
          >
            <ShoppingBag size={20} /> {inCart ? "View cart" : "Add to cart"}
          </button>
        </div>
        {!user && <p className="mt-4 text-sm muted">Log in as a customer to add this phone to your cart. WhatsApp is available to everyone.</p>}
      </div>
    </div>
  );
}
