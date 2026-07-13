import MobileDetailsClient from "@/components/MobileDetailsClient";
import { mobileSpecText } from "@/lib/mobileSpecs";
import { absoluteUrl } from "@/lib/site";

async function getMobile(id) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.startsWith("http")
    ? process.env.NEXT_PUBLIC_API_URL
    : "http://127.0.0.1:5001/api";

  try {
    const response = await fetch(`${baseUrl}/mobiles/${id}`, { next: { revalidate: 300 } });
    if (!response.ok) return null;
    const data = await response.json();
    return data.mobile;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const mobile = await getMobile(id);

  if (!mobile) {
    return {
      title: "Mobile Details",
      description: "View mobile details and contact TechCapital in G-11 Islamabad.",
      alternates: {
        canonical: `/mobiles/${id}`,
      },
    };
  }

  const slug = mobile.slug || mobile._id;
  return {
    title: `${mobile.name} Price in Islamabad`,
    description: `${mobile.name} ${mobileSpecText(mobile)} price and availability at TechCapital Mobile Shop in G-11 Markaz Islamabad.`,
    alternates: {
      canonical: absoluteUrl(`/mobiles/${slug}`),
    },
    openGraph: {
      title: `${mobile.name} at TechCapital Islamabad`,
      description: `${mobile.brand} ${mobile.storage} mobile available in G-11 Islamabad.`,
      url: absoluteUrl(`/mobiles/${slug}`),
      images: mobile.images?.length ? mobile.images : undefined,
    },
  };
}

export default async function MobileDetailsPage({ params }) {
  const { id } = await params;
  return <MobileDetailsClient id={id} />;
}
