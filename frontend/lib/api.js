import { siteConfig } from "./site";
import { mobileSpecLabel, mobileSpecValue } from "./mobileSpecs";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "/api";

export async function api(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
}

export async function uploadImages(files) {
  const formData = new FormData();
  Array.from(files).forEach((file) => formData.append("images", file));

  const response = await fetch(`${API_URL}/uploads/images`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Image upload failed");
  }
  return data.images;
}

export function formatPrice(price) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(price);
}

export function whatsappUrl(message) {
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const paymentMethods = [
  {
    id: "bank_transfer",
    label: "Bank Transfer",
    shortLabel: "Bank",
    instructions:
      "Transfer the total amount, then send the receipt screenshot on WhatsApp.",
    details: "Account number: 03131990003",
  },
  {
    id: "easypaisa_jazzcash",
    label: "Easypaisa / JazzCash",
    shortLabel: "Wallet",
    instructions:
      "Send payment to the shop wallet, then share the transaction ID on WhatsApp.",
    details: "Easypaisa/JazzCash: 03131990003",
  },
  {
    id: "cash",
    label: "Hand to Hand Cash",
    shortLabel: "Cash",
    instructions:
      "Reserve the phone on WhatsApp and pay cash when you visit the shop.",
    details: `Shop address: ${siteConfig.address}`,
  },
];

export function paymentMethodLabel(id) {
  return paymentMethods.find((method) => method.id === id)?.label || "";
}

export function mobileWhatsAppMessage(mobile) {
  const availabilityQuestion =
    mobile.status === "sold_out"
      ? "Is this mobile available again?"
      : "Is this available?";

  return `Assalamualaikum, I am interested in this mobile:

Mobile: ${mobile.name}
Price: Rs ${Number(mobile.price).toLocaleString("en-PK")}
Storage: ${mobile.storage}
${mobileSpecLabel(mobile)}: ${mobileSpecValue(mobile)}

${availabilityQuestion}`;
}
