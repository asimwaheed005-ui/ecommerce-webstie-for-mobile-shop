"use client";

import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import MobileCard from "@/components/MobileCard";
import { api, formatPrice } from "@/lib/api";

export default function Home() {
  const [mobiles, setMobiles] = useState([]);
  const featuredMobile = mobiles[0];

  useEffect(() => {
    api("/mobiles?status=in_stock&sort=featured").then((data) => setMobiles(data.mobiles.slice(0, 3))).catch(() => {});
  }, []);

  return (
    <>
      <section className="hero-panel relative overflow-hidden border-b border-white/10">
        <div className="shell relative grid min-h-[620px] items-center gap-12 py-16 lg:grid-cols-[1.08fr_.92fr] lg:py-20">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-black text-gold">
              <Sparkles size={16} /> Trusted mobile shop in G-11 Markaz
            </div>
            <p className="eyebrow mt-6">Mobile Shop G-11 Islamabad</p>
            <h1 className="mt-5 max-w-3xl text-5xl font-black leading-[.98] tracking-[-.045em] sm:text-7xl">
              Buy new and used mobiles with <span className="text-gold">clear prices and local support.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 muted">Browse available iPhone, Samsung, and Android phones from TechCapital with listed specs, condition notes, and quick WhatsApp assistance.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/mobiles" className="btn-primary">Browse mobiles <ArrowRight size={18} /></Link>
              <Link href="/contact" className="btn-secondary">Visit our shop</Link>
            </div>
            <div className="mt-8 grid max-w-xl gap-3 sm:grid-cols-3">
              {["Verified details", "G-11 Markaz location", "New and pre-owned"].map((keyword) => (
                <div key={keyword} className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm font-bold text-white">
                  <Zap className="mb-2 text-gold" size={17} />
                  {keyword}
                </div>
              ))}
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="card relative overflow-hidden p-4">
              <img
                className="phone-image aspect-[4/5] w-full rounded-md"
                src={featuredMobile?.images?.[0] || "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=85"}
                alt={featuredMobile?.name || "Premium smartphone at TechCapital G-11 Islamabad"}
              />
              <div className="absolute bottom-8 left-8 right-8 rounded-md border border-white/10 bg-black/75 p-5 backdrop-blur">
                <p className="text-sm font-bold uppercase tracking-wider text-gold">Featured stock</p>
                <p className="mt-1 text-2xl font-black">
                  {featuredMobile?.name || "Phones for every budget"}
                </p>
                {featuredMobile ? (
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="font-black text-white">{formatPrice(featuredMobile.price)}</p>
                    <Link href={`/mobiles/${featuredMobile.slug || featuredMobile._id}`} className="text-sm font-bold text-gold">
                      View phone
                    </Link>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="shell grid gap-4 py-12 md:grid-cols-3">
        {[
          [BadgeCheck, "Checked devices", "Clear condition and specifications."],
          [ShieldCheck, "Trusted service", "Buy with confidence from a local shop."],
          [MapPin, "Easy to visit", "Right in G-11 Markaz, Islamabad."],
        ].map(([Icon, title, text]) => (
          <div key={title} className="card flex gap-4 p-5">
            <Icon className="shrink-0 text-gold" />
            <div><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm muted">{text}</p></div>
          </div>
        ))}
      </section>

      <section className="shell py-14">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div><p className="eyebrow">Latest arrivals</p><h2 className="section-title mt-2">Fresh in store</h2></div>
          <Link href="/mobiles" className="font-bold text-gold">View all -&gt;</Link>
        </div>
        {mobiles.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{mobiles.map((mobile) => <MobileCard key={mobile._id} mobile={mobile} />)}</div>
        ) : (
          <div className="card py-16 text-center muted">New inventory will appear here soon.</div>
        )}
      </section>
    </>
  );
}
