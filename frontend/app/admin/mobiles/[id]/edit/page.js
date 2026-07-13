"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AdminGuard from "@/components/AdminGuard";
import MobileForm from "@/components/MobileForm";
import { api } from "@/lib/api";

export default function EditMobilePage() {
  const { id } = useParams();
  const router = useRouter();
  const [mobile, setMobile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/mobiles/${id}`).then((data) => setMobile(data.mobile)).catch((err) => setError(err.message));
  }, [id]);

  async function update(data) {
    await api(`/mobiles/${id}`, { method: "PUT", body: JSON.stringify(data) });
    router.push("/admin");
  }

  return (
    <AdminGuard>
      <div className="shell max-w-4xl py-14">
        <p className="eyebrow">Inventory</p><h1 className="mb-8 mt-2 text-4xl font-black">Edit mobile</h1>
        {error && <p className="text-red-300">{error}</p>}
        {mobile ? <MobileForm initial={mobile} onSubmit={update} submitLabel="Save changes" /> : !error && <p className="muted">Loading mobile...</p>}
      </div>
    </AdminGuard>
  );
}
