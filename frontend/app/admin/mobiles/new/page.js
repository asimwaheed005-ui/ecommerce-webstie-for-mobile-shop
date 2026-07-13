"use client";

import { useRouter } from "next/navigation";
import AdminGuard from "@/components/AdminGuard";
import MobileForm from "@/components/MobileForm";
import { api } from "@/lib/api";

export default function AddMobilePage() {
  const router = useRouter();
  async function create(data) {
    await api("/mobiles", { method: "POST", body: JSON.stringify(data) });
    router.push("/admin");
  }
  return <AdminGuard><div className="shell max-w-4xl py-14"><p className="eyebrow">Inventory</p><h1 className="mb-8 mt-2 text-4xl font-black">Add mobile</h1><MobileForm onSubmit={create} submitLabel="Add to inventory" /></div></AdminGuard>;
}
