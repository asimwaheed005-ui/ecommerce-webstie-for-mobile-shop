"use client";

import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);
const CART_KEY = "techcapital-cart";
const LEGACY_CART_KEY = "mamu-cart";

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved =
      window.localStorage.getItem(CART_KEY) ||
      window.localStorage.getItem(LEGACY_CART_KEY);
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch {
        window.localStorage.removeItem(CART_KEY);
        window.localStorage.removeItem(LEGACY_CART_KEY);
      }
    }
    window.localStorage.removeItem(LEGACY_CART_KEY);
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items, ready]);

  function addItem(mobile) {
    setItems((current) =>
      current.some((item) => item._id === mobile._id)
        ? current
        : [...current, mobile],
    );
  }

  function removeItem(id) {
    setItems((current) => current.filter((item) => item._id !== id));
  }

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, clear: () => setItems([]) }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
