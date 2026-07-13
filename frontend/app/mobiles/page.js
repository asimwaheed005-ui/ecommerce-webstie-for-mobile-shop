import { Suspense } from "react";
import MobilesCatalog from "@/components/MobilesCatalog";

export const metadata = {
  title: "Mobiles in G-11 Islamabad | iPhone & Samsung Prices",
  description:
    "Browse iPhone, Samsung Galaxy, new, open-box, and used mobiles at TechCapital Mobile Shop in G-11 Markaz Islamabad.",
  alternates: {
    canonical: "/mobiles",
  },
};

export default function MobilesPage() {
  return (
    <Suspense fallback={<div className="shell py-20 text-center muted">Loading mobiles...</div>}>
      <MobilesCatalog />
    </Suspense>
  );
}
