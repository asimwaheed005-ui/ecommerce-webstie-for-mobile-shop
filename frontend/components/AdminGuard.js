"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

export default function AdminGuard({ children }) {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user?.role !== "admin") router.replace("/admin/login");
  }, [loading, router, user]);

  if (loading || user?.role !== "admin") {
    return <div className="shell py-24 text-center muted">Checking admin access...</div>;
  }
  return children;
}
