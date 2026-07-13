"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

export default function AuthForm({ mode = "login", admin = false }) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ name: "", phone: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (mode === "register" && form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setBusy(true);
    try {
      const path = admin ? "/auth/admin-login" : `/auth/${mode}`;
      const payload = {
        name: form.name,
        phone: form.phone,
        password: form.password,
      };
      const data = await api(path, { method: "POST", body: JSON.stringify(payload) });
      setUser(data.user);
      router.push(admin ? "/admin" : "/account");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card mx-auto w-full max-w-md p-7 sm:p-9">
      {mode === "login" && (
        <div className="mb-7 grid grid-cols-2 rounded-xl border border-white/10 bg-black/30 p-1">
          <Link
            href="/login"
            className={`rounded-lg px-3 py-2.5 text-center text-sm font-bold ${
              admin ? "text-zinc-400 hover:text-white" : "bg-gold text-black"
            }`}
          >
            Customer Login
          </Link>
          <Link
            href="/admin/login"
            className={`rounded-lg px-3 py-2.5 text-center text-sm font-bold ${
              admin ? "bg-gold text-black" : "text-zinc-400 hover:text-white"
            }`}
          >
            Admin Login
          </Link>
        </div>
      )}
      <p className="eyebrow">{admin ? "Secure access" : "Welcome"}</p>
      <h1 className="mt-2 text-3xl font-black">{admin ? "Admin login" : mode === "register" ? "Create account" : "Customer login"}</h1>
      <p className="mt-2 muted">{admin ? "Authorized staff only." : "Use your Pakistani mobile number."}</p>

      <div className="mt-7 grid gap-4">
        {mode === "register" && (
          <label className="field-label">Full name
            <input className="field" required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
        )}
        <label className="field-label">Phone number
          <input className="field" required placeholder="03XXXXXXXXX" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </label>
        <label className="field-label">Password
          <input className="field" required minLength={8} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        {mode === "register" && (
          <label className="field-label">Confirm password
            <input className="field" required minLength={8} type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
          </label>
        )}
      </div>
      {error && <p className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
      <button disabled={busy} className="btn-primary mt-6 w-full">{busy ? "Please wait..." : mode === "register" ? "Register" : "Login"}</button>
      {!admin && (
        <div className="mt-5 grid gap-3 text-center text-sm muted">
          <p>
            {mode === "register" ? "Already registered? " : "New customer? "}
            <Link className="font-bold text-gold" href={mode === "register" ? "/login" : "/register"}>
              {mode === "register" ? "Login" : "Create account"}
            </Link>
          </p>
          {mode === "login" && (
            <p>
              Shop administrator?{" "}
              <Link className="font-bold text-gold" href="/admin/login">
                Admin Login
              </Link>
            </p>
          )}
        </div>
      )}
    </form>
  );
}
