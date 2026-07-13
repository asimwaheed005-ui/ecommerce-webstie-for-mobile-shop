"use client";

import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import MobileCard from "@/components/MobileCard";
import { api } from "@/lib/api";

export default function MobilesCatalog() {
  const searchParams = useSearchParams();
  const [mobiles, setMobiles] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    brand: "",
    condition: "",
    status: "",
    minPrice: "",
    maxPrice: "",
    sort: "newest",
  });

  useEffect(() => {
    setFilters((current) => ({ ...current, search: searchParams.get("search") || "" }));
  }, [searchParams]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
      const data = await api(`/mobiles?${query}`);
      setMobiles(data.mobiles);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    api("/mobiles/brands").then((data) => setBrands(data.brands)).catch(() => {});
  }, []);

  function update(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="shell py-14">
      <p className="eyebrow">Our inventory</p>
      <h1 className="section-title mt-2">Available mobiles in G-11 Islamabad</h1>
      <p className="mt-4 max-w-2xl muted">
        Compare current iPhone, Samsung Galaxy, new, open-box, and used mobiles
        listed by TechCapital Islamabad.
      </p>
      <div className="card mt-8 grid gap-3 p-4 md:grid-cols-4">
        <label className="search-control md:col-span-2">
          <Search className="search-control-icon" size={20} />
          <input className="search-control-input" placeholder="Search name, brand, storage..." value={filters.search} onChange={(e) => update("search", e.target.value)} />
        </label>
        <select className="field" value={filters.brand} onChange={(e) => update("brand", e.target.value)}>
          <option value="">All brands</option>{brands.map((brand) => <option key={brand}>{brand}</option>)}
        </select>
        <select className="field" value={filters.condition} onChange={(e) => update("condition", e.target.value)}>
          <option value="">Any condition</option><option value="new">New</option><option value="open_box">Open box</option><option value="used">Used</option>
        </select>
        <select className="field" value={filters.status} onChange={(e) => update("status", e.target.value)}>
          <option value="">Any status</option><option value="in_stock">In stock</option><option value="sold_out">Sold out</option>
        </select>
        <input className="field" min="0" type="number" placeholder="Min price" value={filters.minPrice} onChange={(e) => update("minPrice", e.target.value)} />
        <input className="field" min="0" type="number" placeholder="Max price" value={filters.maxPrice} onChange={(e) => update("maxPrice", e.target.value)} />
        <select className="field" value={filters.sort} onChange={(e) => update("sort", e.target.value)}>
          <option value="newest">Newest</option><option value="price_desc">Price High to Low</option><option value="price_asc">Price Low to High</option><option value="name">Name</option>
        </select>
      </div>
      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="muted">{loading ? "Loading..." : `${mobiles.length} mobile${mobiles.length === 1 ? "" : "s"} found`}</p>
        <button className="rounded-md border border-white/10 px-3 py-2 text-sm font-bold text-gold hover:border-gold/50 hover:bg-gold/10" onClick={() => setFilters({ search: "", brand: "", condition: "", status: "", minPrice: "", maxPrice: "", sort: "newest" })}>Reset filters</button>
      </div>
      {!loading && mobiles.length === 0 ? (
        <div className="card mt-8 py-20 text-center muted">No mobiles match those filters.</div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{mobiles.map((mobile) => <MobileCard key={mobile._id} mobile={mobile} />)}</div>
      )}
    </div>
  );
}
