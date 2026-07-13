"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { formatPrice, paymentMethods } from "@/lib/api";

export default function PaymentInstructionsModal({ mobile, onClose }) {
  if (!mobile) return null;

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/70 px-4 py-6 backdrop-blur-sm">
      <div className="card w-full max-w-lg overflow-hidden">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 p-5">
          <div>
            <p className="eyebrow">Added to cart</p>
            <h2 className="mt-2 text-2xl font-black">{mobile.name}</h2>
            <p className="mt-1 text-gold font-black">{formatPrice(mobile.price)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/15"
            aria-label="Close payment instructions"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-5">
          <p className="text-sm muted">
            Choose your payment option in cart. TechCapital confirms final availability,
            price, and payment receipt on WhatsApp before completing the order.
          </p>
          <div className="mt-4 grid gap-2">
            {paymentMethods.map((method) => (
              <div key={method.id} className="rounded-lg border border-white/10 bg-black/25 p-4">
                <p className="font-bold text-white">{method.label}</p>
                <p className="mt-1 text-sm text-gold">{method.details}</p>
                <p className="mt-2 text-sm muted">{method.instructions}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <Link href="/cart" className="btn-primary">Go to cart</Link>
            <button type="button" onClick={onClose} className="btn-secondary">
              Keep shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
