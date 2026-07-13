export const siteConfig = {
  name: "TechNtap",
  title: "TechNtap Mobile Shop G-11 Islamabad",
  description:
    "Buy iPhone, Samsung Galaxy, and quality used mobiles from TechNtap Mobile Shop in G-11 Markaz, Islamabad with WhatsApp support.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://techntap.com",
  phone: "03131990003",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "923131990003",
  address: "Silver City Plaza, near Faisal Cloth, G-11 Markaz, Islamabad.",
  mapQuery: "Silver City Plaza near Faisal Cloth G-11 Markaz Islamabad",
  keywords: [
    "Mobile Shop G-11 Islamabad",
    "iPhone Price Islamabad",
    "Silver City Plaza G-11 Islamabad",
    "Mobile Shop in G-11 Islamabad",
    "TechNtap Islamabad",
  ],
  socials: {
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
  },
};

export function absoluteUrl(path = "/") {
  return new URL(path, siteConfig.url).toString();
}

export function googleMapsEmbedUrl(query = siteConfig.mapQuery) {
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
}
