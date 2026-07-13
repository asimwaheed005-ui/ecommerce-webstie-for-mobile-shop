import Link from "next/link";
import { Facebook, Instagram, MapPin, MessageCircle, Phone, Smartphone } from "lucide-react";
import { whatsappUrl } from "@/lib/api";
import { googleMapsEmbedUrl, siteConfig } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#070b12]">
      <div className="shell grid gap-8 py-12 lg:grid-cols-[1.1fr_.8fr_1fr_1.1fr]">
        <div>
          <div className="mb-4 flex items-center gap-2 font-black">
            <Smartphone className="text-gold" /> TechCapital
          </div>
          <p className="muted max-w-sm">
            Best Mobile Deals in Islamabad G-11 Markaz. Quality mobiles, fair
            prices, and straight answers.
          </p>
        </div>
        <div>
          <h3 className="mb-4 font-bold">Quick links</h3>
          <div className="grid gap-2 muted">
            <Link href="/mobiles">Browse mobiles</Link>
            <Link href="/about">About us</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/admin/login">Admin</Link>
          </div>
        </div>
        <div className="grid content-start gap-3 muted">
          <p className="flex gap-2">
            <MapPin className="text-gold" size={20} /> {siteConfig.address}
          </p>
          <p className="flex gap-2">
            <Phone className="text-gold" size={20} /> {siteConfig.phone}
          </p>
          <a
            href={whatsappUrl("Assalamualaikum, I would like to ask about TechCapital mobiles.")}
            target="_blank"
            rel="noreferrer"
            className="btn-primary mt-2 w-fit"
          >
            <MessageCircle size={18} /> WhatsApp
          </a>
          <div className="mt-2 flex gap-2 text-white">
            <a href={siteConfig.socials.instagram} target="_blank" rel="noreferrer" className="grid size-9 place-items-center rounded-md border border-white/15 hover:border-gold/50 hover:text-gold" aria-label="TechCapital Instagram">
              <Instagram size={17} />
            </a>
            <a href={siteConfig.socials.facebook} target="_blank" rel="noreferrer" className="grid size-9 place-items-center rounded-md border border-white/15 hover:border-gold/50 hover:text-gold" aria-label="TechCapital Facebook">
              <Facebook size={17} />
            </a>
          </div>
        </div>
        <div>
          <h3 className="mb-4 font-bold">Find us</h3>
          <iframe
            title="TechCapital Google Maps location at Silver City Plaza near Faisal Bank G-11 Markaz Islamabad"
            src={googleMapsEmbedUrl()}
            className="h-44 w-full rounded-md border border-white/10"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
      <p className="border-t border-white/10 py-5 text-center text-sm text-zinc-500">
        2026 TechCapital. All rights reserved.
      </p>
    </footer>
  );
}
