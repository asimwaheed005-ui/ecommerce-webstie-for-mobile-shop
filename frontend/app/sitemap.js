import { absoluteUrl } from "@/lib/site";

const staticRoutes = ["", "/mobiles", "/about", "/contact", "/login", "/register"];

async function getMobiles() {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.startsWith("http")
    ? process.env.NEXT_PUBLIC_API_URL
    : "http://127.0.0.1:5001/api";

  try {
    const response = await fetch(`${baseUrl}/mobiles`, { next: { revalidate: 3600 } });
    if (!response.ok) return [];
    const data = await response.json();
    return data.mobiles || [];
  } catch {
    return [];
  }
}

export default async function sitemap() {
  const now = new Date();
  const mobiles = await getMobiles();

  return [
    ...staticRoutes.map((route) => ({
      url: absoluteUrl(route || "/"),
      lastModified: now,
      changeFrequency: route === "" ? "daily" : "weekly",
      priority: route === "" ? 1 : 0.8,
    })),
    ...mobiles.map((mobile) => ({
      url: absoluteUrl(`/mobiles/${mobile.slug || mobile._id}`),
      lastModified: mobile.updatedAt ? new Date(mobile.updatedAt) : now,
      changeFrequency: "daily",
      priority: 0.7,
    })),
  ];
}
