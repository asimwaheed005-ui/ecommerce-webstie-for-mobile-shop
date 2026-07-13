"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Download,
  PackageCheck,
  PackageX,
  RotateCcw,
  Save,
  Search,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import AdminGuard from "@/components/AdminGuard";
import { api, formatPrice } from "@/lib/api";
import { mobileSpecText } from "@/lib/mobileSpecs";

function numberValue(value) {
  const parsed = Number(value || 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function csvEscape(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

export default function AdminAccountsPage() {
  const [mobiles, setMobiles] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const load = useCallback(async () => {
    try {
      setError("");
      const data = await api("/mobiles");
      setMobiles(data.mobiles);
      setDrafts(
        Object.fromEntries(
          data.mobiles.map((mobile) => [
            mobile._id,
            {
              purchasePrice: mobile.purchasePrice || "",
              sellingPrice: mobile.sellingPrice || "",
            },
          ]),
        ),
      );
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function updateDraft(id, field, value) {
    setDrafts((current) => ({
      ...current,
      [id]: {
        ...(current[id] || {}),
        [field]: value,
      },
    }));
  }

  async function saveRow(mobile, nextStatus = null) {
    const draft = drafts[mobile._id] || {};
    const purchasePrice = numberValue(draft.purchasePrice);
    const sellingPrice = numberValue(draft.sellingPrice);

    setBusyId(mobile._id);
    setError("");
    try {
      const payload = {
        purchasePrice,
        sellingPrice,
      };
      if (nextStatus) payload.status = nextStatus;

      await api(`/mobiles/${mobile._id}/finance`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  const filteredMobiles = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return mobiles.filter((mobile) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "sold" && mobile.status === "sold_out") ||
        (filter === "stock" && mobile.status === "in_stock");
      const matchesSearch =
        !needle ||
        [mobile.name, mobile.brand, mobile.storage, mobileSpecText(mobile)]
          .join(" ")
          .toLowerCase()
          .includes(needle);

      return matchesFilter && matchesSearch;
    });
  }, [filter, mobiles, query]);

  const totals = useMemo(() => {
    return mobiles.reduce(
      (summary, mobile) => {
        const purchase = numberValue(mobile.purchasePrice);
        const selling = mobile.status === "sold_out" ? numberValue(mobile.sellingPrice) : 0;

        summary.totalInvestment += purchase;
        if (mobile.status === "in_stock") summary.stockInvestment += purchase;
        if (mobile.status === "sold_out") {
          summary.income += selling;
          summary.soldInvestment += purchase;
        }
        return summary;
      },
      { totalInvestment: 0, stockInvestment: 0, soldInvestment: 0, income: 0 },
    );
  }, [mobiles]);

  const profit = totals.income - totals.soldInvestment;
  const stats = [
    ["Total investment", totals.totalInvestment],
    ["Stock investment", totals.stockInvestment],
    ["Income from sold", totals.income],
    ["Profit / loss", profit],
  ];

  function exportCsv() {
    const headers = [
      "Phone",
      "Brand",
      "Specs",
      "Status",
      "Purchase Price",
      "Asking Price",
      "Selling Price",
      "Profit",
      "Sold Date",
    ];
    const rows = filteredMobiles.map((mobile) => {
      const purchase = numberValue(mobile.purchasePrice);
      const selling = mobile.status === "sold_out" ? numberValue(mobile.sellingPrice) : 0;
      return [
        mobile.name,
        mobile.brand,
        mobileSpecText(mobile),
        mobile.status === "sold_out" ? "Sold" : "In stock",
        purchase,
        mobile.price,
        selling,
        selling - purchase,
        formatDate(mobile.soldAt),
      ];
    });
    const csv = [headers, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "techcapital-accounts-sheet.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AdminGuard>
      <div className="shell py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/admin" className="btn-secondary px-3 py-2 text-sm">
              <ArrowLeft size={16} /> Dashboard
            </Link>
            <p className="eyebrow mt-6">Income and purchases</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">Accounts sheet</h1>
          </div>
          <button type="button" onClick={exportCsv} className="btn-primary">
            <Download size={18} /> Export CSV
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(([label, value]) => (
            <div key={label} className="card p-5">
              <p className="text-sm font-bold muted">{label}</p>
              <p className={`mt-3 text-2xl font-black ${label === "Profit / loss" && value < 0 ? "text-red-300" : "text-gold"}`}>
                {formatPrice(value)}
              </p>
            </div>
          ))}
        </div>

        <section className="card mt-6 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="search-control w-full sm:w-80">
              <Search className="search-control-icon" size={18} />
              <input
                className="search-control-input"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search accounts"
              />
            </label>
            <div className="grid w-full grid-cols-3 gap-2 sm:w-auto">
              {[
                ["all", "All"],
                ["stock", "Stock"],
                ["sold", "Sold"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFilter(value)}
                  className={filter === value ? "btn-primary px-3 py-2 text-sm" : "btn-secondary px-3 py-2 text-sm"}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="mt-5 rounded-xl bg-red-500/10 p-4 text-red-300">{error}</p>}

          <div className="mt-5 overflow-x-auto rounded-lg border border-white/10">
            <table className="w-full min-w-[1040px] border-collapse text-sm">
              <thead className="bg-white/10 text-left text-xs uppercase text-zinc-300">
                <tr>
                  <th className="px-3 py-3">Phone</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Purchase</th>
                  <th className="px-3 py-3">Asking</th>
                  <th className="px-3 py-3">Selling</th>
                  <th className="px-3 py-3">Profit</th>
                  <th className="px-3 py-3">Sold date</th>
                  <th className="px-3 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMobiles.map((mobile) => {
                  const draft = drafts[mobile._id] || {};
                  const purchase = numberValue(draft.purchasePrice);
                  const selling = numberValue(draft.sellingPrice);
                  const isSold = mobile.status === "sold_out";
                  const rowProfit = (isSold ? selling : 0) - purchase;

                  return (
                    <tr key={mobile._id} className="border-t border-white/10 bg-black/20 align-top">
                      <td className="px-3 py-3">
                        <p className="font-black">{mobile.name}</p>
                        <p className="mt-1 text-xs muted">{mobile.brand} - {mobileSpecText(mobile)}</p>
                      </td>
                      <td className="px-3 py-3">
                        <span className={`badge ${isSold ? "badge-danger" : ""}`}>
                          {isSold ? "Sold" : "In stock"}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <input
                          className="field min-w-32 py-2"
                          type="number"
                          min="0"
                          value={draft.purchasePrice ?? ""}
                          onChange={(event) => updateDraft(mobile._id, "purchasePrice", event.target.value)}
                        />
                      </td>
                      <td className="px-3 py-3 font-black text-gold">{formatPrice(mobile.price)}</td>
                      <td className="px-3 py-3">
                        <input
                          className="field min-w-32 py-2"
                          type="number"
                          min="0"
                          value={draft.sellingPrice ?? ""}
                          onChange={(event) => updateDraft(mobile._id, "sellingPrice", event.target.value)}
                        />
                      </td>
                      <td className={`px-3 py-3 font-black ${rowProfit < 0 ? "text-red-300" : "text-gold"}`}>
                        {isSold ? formatPrice(rowProfit) : "-"}
                      </td>
                      <td className="px-3 py-3 muted">{formatDate(mobile.soldAt)}</td>
                      <td className="px-3 py-3">
                        <div className="grid gap-2">
                          <button
                            type="button"
                            disabled={busyId === mobile._id}
                            onClick={() => saveRow(mobile)}
                            className="btn-secondary px-3 py-2 text-sm"
                          >
                            <Save size={15} /> Save
                          </button>
                          {isSold ? (
                            <button
                              type="button"
                              disabled={busyId === mobile._id}
                              onClick={() => saveRow(mobile, "in_stock")}
                              className="btn-secondary px-3 py-2 text-sm"
                            >
                              <RotateCcw size={15} /> In stock
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={busyId === mobile._id}
                              onClick={() => saveRow(mobile, "sold_out")}
                              className="btn-primary px-3 py-2 text-sm"
                            >
                              <Check size={15} /> Sold
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!filteredMobiles.length && (
              <div className="grid gap-3 py-14 text-center muted">
                {filter === "sold" ? <PackageX className="mx-auto text-gold" /> : <PackageCheck className="mx-auto text-gold" />}
                <p>No rows match this sheet view.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </AdminGuard>
  );
}
