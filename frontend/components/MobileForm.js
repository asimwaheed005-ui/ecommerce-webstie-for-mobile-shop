"use client";

import { ImagePlus, X } from "lucide-react";
import { useState } from "react";
import { uploadImages } from "@/lib/api";
import { isAppleMobile, mobileBrands } from "@/lib/mobileSpecs";

const empty = {
  name: "",
  brand: "",
  price: "",
  purchasePrice: "",
  storage: "",
  ram: "",
  batteryHealth: "",
  color: "",
  ptaStatus: "unknown",
  warranty: "",
  accessories: "",
  conditionNotes: "",
  featured: false,
  condition: "new",
  status: "in_stock",
  images: [""],
};

export default function MobileForm({ initial, onSubmit, submitLabel = "Save mobile" }) {
  const [form, setForm] = useState(initial ? { ...initial, images: initial.images.length ? initial.images : [""] } : empty);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const appleSelected = isAppleMobile(form.brand);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSubmit({
        ...form,
        ram: appleSelected ? "" : form.ram,
        batteryHealth: appleSelected ? form.batteryHealth : "",
        discountPercent: 0,
        images: form.images.filter(Boolean),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleFiles(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setError("");
    try {
      const remaining = 8 - form.images.filter(Boolean).length;
      if (files.length > remaining) {
        throw new Error(`You can add ${remaining} more image${remaining === 1 ? "" : "s"}`);
      }
      const images = await uploadImages(files);
      update("images", [...form.images.filter(Boolean), ...images]);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  function removeImage(index) {
    update(
      "images",
      form.images.filter((_, currentIndex) => currentIndex !== index),
    );
  }

  return (
    <form onSubmit={submit} className="card grid gap-5 p-6 md:grid-cols-2">
      <label className="field-label">Name
        <input className="field" required value={form.name} onChange={(e) => update("name", e.target.value)} />
      </label>
      <label className="field-label">Brand
        <select className="field" required value={form.brand} onChange={(e) => update("brand", e.target.value)}>
          <option value="">Select brand</option>
          {mobileBrands.map((brand) => (
            <option key={brand} value={brand}>{brand}</option>
          ))}
        </select>
      </label>
      <label className="field-label">Storage
        <input className="field" required placeholder="128GB" value={form.storage} onChange={(e) => update("storage", e.target.value)} />
      </label>
      {appleSelected ? (
        <label className="field-label">Battery health
          <input className="field" required placeholder="92%" value={form.batteryHealth || ""} onChange={(e) => update("batteryHealth", e.target.value)} />
        </label>
      ) : (
        <label className="field-label">RAM
          <input className="field" required placeholder="8GB" value={form.ram || ""} onChange={(e) => update("ram", e.target.value)} />
        </label>
      )}
      <label className="field-label">Price (PKR)
        <input className="field" required min="0" type="number" value={form.price} onChange={(e) => update("price", e.target.value)} />
      </label>
      <label className="field-label">Purchase price / investment (PKR)
        <input className="field" min="0" type="number" value={form.purchasePrice || ""} onChange={(e) => update("purchasePrice", e.target.value)} />
      </label>
      <label className="field-label">Color
        <input className="field" placeholder="Black, Blue, Titanium..." value={form.color || ""} onChange={(e) => update("color", e.target.value)} />
      </label>
      <label className="field-label">PTA status
        <select className="field" value={form.ptaStatus || "unknown"} onChange={(e) => update("ptaStatus", e.target.value)}>
          <option value="unknown">Unknown / not mentioned</option>
          <option value="approved">PTA Approved</option>
          <option value="non_pta">Non-PTA</option>
          <option value="cpid">CPID</option>
          <option value="patched">Patched</option>
          <option value="gevey">Gevey</option>
        </select>
      </label>
      <label className="field-label">Warranty
        <input className="field" placeholder="7 days checking, official warranty..." value={form.warranty || ""} onChange={(e) => update("warranty", e.target.value)} />
      </label>
      <label className="field-label">Accessories
        <input className="field" placeholder="Box, charger, cable..." value={form.accessories || ""} onChange={(e) => update("accessories", e.target.value)} />
      </label>
      <label className="field-label">Condition
        <select className="field" value={form.condition} onChange={(e) => update("condition", e.target.value)}>
          <option value="new">New</option><option value="open_box">Open box</option><option value="used">Used</option>
        </select>
      </label>
      <label className="field-label">Stock status
        <select className="field" value={form.status} onChange={(e) => update("status", e.target.value)}>
          <option value="in_stock">In stock</option><option value="sold_out">Sold out</option>
        </select>
      </label>
      <label className="field-label">Marketing
        <span className="flex min-h-[3.1rem] items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4">
          <input
            type="checkbox"
            checked={Boolean(form.featured)}
            onChange={(e) => update("featured", e.target.checked)}
          />
          <span>Featured on homepage</span>
        </span>
      </label>
      <label className="field-label md:col-span-2">Condition notes
        <textarea
          className="field min-h-28 resize-y"
          placeholder="Mention scratches, repair history, battery notes, panel, Face ID, fingerprint, etc."
          value={form.conditionNotes || ""}
          onChange={(e) => update("conditionNotes", e.target.value)}
        />
      </label>
      <div className="md:col-span-2">
        <label className="field-label">Product images (upload from laptop/device)</label>
        <label className="mt-2 flex min-h-36 cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-gold/45 bg-gold/10 p-6 text-center hover:bg-gold/15">
          <ImagePlus className="text-gold" size={34} />
          <span className="font-black">{uploading ? "Uploading..." : "Choose image files"}</span>
          <span className="text-sm muted">JPEG, PNG, WEBP, or GIF. Up to 8 images, 5MB each.</span>
          <input
            className="hidden"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            multiple
            disabled={uploading || form.images.filter(Boolean).length >= 8}
            onChange={handleFiles}
          />
        </label>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
          {form.images.filter(Boolean).map((image, index) => (
            <div key={image} className="relative overflow-hidden rounded-lg border border-white/10 bg-black/30">
              <img src={image} alt="" className="phone-image aspect-square w-full" />
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-black/75 text-white"
                aria-label="Remove image"
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
      {error && <p className="text-red-300 md:col-span-2">{error}</p>}
      <button disabled={busy} className="btn-primary md:col-span-2">{busy ? "Saving..." : submitLabel}</button>
    </form>
  );
}
