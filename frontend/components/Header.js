"use client";

import Link from "next/link";
import { Menu, Search, ShoppingBag, Smartphone, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

const links = [
  ["Home", "/"],
  ["Mobiles", "/mobiles"],
  ["About", "/about"],
  ["Contact", "/contact"],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const router = useRouter();
  const { user, logout } = useAuth();
  const { items } = useCart();

  function submitSearch(event) {
    event.preventDefault();
    const query = search.trim();
    router.push(query ? `/mobiles?search=${encodeURIComponent(query)}` : "/mobiles");
    setOpen(false);
  }

  return (
    <header className="brand-glass sticky top-0 z-50 border-b border-white/10 backdrop-blur">
      <div className="shell flex min-h-[4.5rem] items-center justify-between gap-4 py-3">
        <Link href="/" className="flex items-center gap-3 font-black tracking-tight">
          <span className="brand-mark grid size-10 place-items-center rounded-md bg-gold text-black">
            <Smartphone size={22} />
          </span>
          <span className="grid leading-tight">
            <span className="text-lg">Tech<span className="text-gold">Capital</span></span>
            <span className="hidden text-[.65rem] font-bold uppercase tracking-[.16em] text-zinc-400 sm:block">Mobile Shop Islamabad</span>
          </span>
        </Link>

        <nav className="hidden min-w-0 items-center gap-5 md:flex lg:gap-7">
          {user?.role === "admin" && <Link href="/admin" className="nav-link">Dashboard</Link>}
          {user?.role === "customer" && <Link href="/account" className="nav-link">Dashboard</Link>}
          {links.map(([label, href]) => (
            <Link key={href} href={href} className="nav-link">{label}</Link>
          ))}
        </nav>

        <div className="hidden min-w-0 items-center gap-3 md:flex">
          <form onSubmit={submitSearch} className="search-control header-search-control">
            <Search className="search-control-icon" size={17} />
            <input
              className="search-control-input"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search mobiles"
              aria-label="Search mobiles"
            />
          </form>
          <Link href="/cart" className="relative rounded-md border border-white/15 p-2.5 hover:border-gold/50 hover:text-gold" aria-label="Cart">
            <ShoppingBag size={20} />
            {items.length > 0 && <span className="cart-count">{items.length}</span>}
          </Link>
          {user ? (
            <button onClick={logout} className="btn-secondary">Logout</button>
          ) : (
            <Link href="/login" className="btn-secondary">Login</Link>
          )}
        </div>

        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="shell grid gap-3 border-t border-white/10 py-5 md:hidden">
          <form onSubmit={submitSearch} className="search-control">
            <Search className="search-control-icon" size={20} />
            <input
              className="search-control-input"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search iPhone, Samsung..."
              aria-label="Search mobiles"
            />
          </form>
          {links.map(([label, href]) => (
            <Link key={href} href={href} className="nav-link py-1" onClick={() => setOpen(false)}>{label}</Link>
          ))}
          {user?.role === "admin" && <Link href="/admin" className="nav-link py-1" onClick={() => setOpen(false)}>Dashboard</Link>}
          {user?.role === "customer" && <Link href="/account" className="nav-link py-1" onClick={() => setOpen(false)}>Dashboard</Link>}
          <Link href="/cart" className="nav-link py-1" onClick={() => setOpen(false)}>Cart ({items.length})</Link>
          {user ? <button className="nav-link text-left" onClick={logout}>Logout</button> : <Link href="/login" className="nav-link py-1">Login</Link>}
        </div>
      )}
    </header>
  );
}
