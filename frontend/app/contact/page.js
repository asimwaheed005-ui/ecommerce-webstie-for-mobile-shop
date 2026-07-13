import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { whatsappUrl } from "@/lib/api";
import { googleMapsEmbedUrl, siteConfig } from "@/lib/site";

export const metadata = {
  title: "Contact TechNtap Mobile Shop G-11 Islamabad",
  description:
    "Visit TechNtap in G-11 Markaz Islamabad or contact us on WhatsApp for iPhone, Samsung Galaxy, and mobile prices.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <div className="shell grid gap-10 py-16 lg:grid-cols-2">
      <div>
        <p className="eyebrow">Contact</p>
        <h1 className="section-title mt-3">TechNtap Mobile Shop in G-11 Islamabad.</h1>
        <p className="mt-5 max-w-xl text-lg leading-8 muted">Questions about iPhone price in Islamabad, Samsung Galaxy stock, or used mobiles? Send us a WhatsApp message or visit the shop in G-11 Markaz.</p>
        <a href={whatsappUrl("Assalam-o-Alaikum, I would like to ask about your available mobiles.")} target="_blank" rel="noreferrer" className="btn-primary mt-8"><MessageCircle size={20} /> Chat on WhatsApp</a>
        <div className="mt-8 rounded-lg border border-white/10 bg-black/25 p-5">
          <h2 className="font-black">Google Business Profile details</h2>
          <p className="mt-3 muted">Shop Name: {siteConfig.name}</p>
          <p className="muted">Address: {siteConfig.address}</p>
          <p className="muted">Phone & WhatsApp: {siteConfig.phone}</p>
          <p className="mt-3 text-sm muted">Add shop-front and product photos to Google Business Profile for better local SEO.</p>
        </div>
      </div>
      <div className="card grid gap-6 p-8">
        <p className="flex gap-4"><MapPin className="shrink-0 text-gold" /><span><strong>Address</strong><br /><span className="muted">{siteConfig.address}</span></span></p>
        <p className="flex gap-4"><Phone className="shrink-0 text-gold" /><span><strong>Phone</strong><br /><span className="muted">{siteConfig.phone}</span></span></p>
        <p className="flex gap-4"><Clock className="shrink-0 text-gold" /><span><strong>Shop hours</strong><br /><span className="muted">Monday to Sunday, 11:00 AM to 10:00 PM</span></span></p>
        <iframe
          title="TechNtap Google Maps location at Silver City Plaza near Faisal Cloth G-11 Markaz Islamabad"
          src={googleMapsEmbedUrl()}
          className="min-h-80 w-full rounded-lg border border-white/10"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </div>
  );
}
