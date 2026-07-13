import { BadgeCheck, HeartHandshake, Store } from "lucide-react";

export const metadata = {
  title: "About TechCapital Mobile Shop G-11 Islamabad",
  description:
    "Learn about TechCapital, a local mobile shop in G-11 Markaz Islamabad for iPhone, Samsung Galaxy, open-box, and used phones.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  return (
    <div className="shell py-16">
      <div className="mx-auto max-w-3xl text-center">
        <p className="eyebrow">About TechCapital</p>
        <h1 className="section-title mt-3">Local shop. Straightforward service.</h1>
        <p className="mt-6 text-lg leading-8 muted">TechCapital serves customers from G-11 Markaz and across Islamabad with carefully listed new, open-box, and used phones. Our goal is simple: useful details, sensible prices, flexible payment choices, and easy communication through WhatsApp.</p>
      </div>
      <div className="mt-14 grid gap-5 md:grid-cols-3">
        {[[Store, "Islamabad based", "Visit us in G-11 Markaz."], [BadgeCheck, "Clear listings", "Condition and specifications shown upfront."], [HeartHandshake, "Human support", "Talk directly with our shop on WhatsApp."]].map(([Icon, title, text]) => (
          <div key={title} className="card p-7"><Icon className="text-gold" size={30} /><h2 className="mt-5 text-xl font-bold">{title}</h2><p className="mt-2 muted">{text}</p></div>
        ))}
      </div>
    </div>
  );
}
