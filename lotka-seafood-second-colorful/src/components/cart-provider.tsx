"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

type ToastItem = { id: number; message: string; ok: boolean };

type CartApi = {
  itemsCount: number;
  subtotal: number;
  refresh: () => Promise<void>;
  notify: (message: string, ok?: boolean) => void;
};

const CartContext = createContext<CartApi | null>(null);

export function useCart(): CartApi {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}

export function CartProvider({
  children,
  initialCount,
  initialSubtotal,
}: {
  children: React.ReactNode;
  initialCount: number;
  initialSubtotal: number;
}) {
  const [itemsCount, setItemsCount] = useState(initialCount);
  const [subtotal, setSubtotal] = useState(initialSubtotal);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { itemsCount: number; subtotal: number };
      setItemsCount(data.itemsCount);
      setSubtotal(data.subtotal);
    } catch {
      /* ignore */
    }
  }, []);

  const notify = useCallback((message: string, ok = true) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, ok }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <CartContext.Provider value={{ itemsCount, subtotal, refresh, notify }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`animate-pop pointer-events-auto flex items-center gap-3 rounded-2xl px-5 py-3 text-sm font-medium text-white shadow-xl ${
              toast.ok ? "bg-navy-800" : "bg-coral-600"
            }`}
          >
            <span className="grid size-6 place-items-center rounded-full bg-white/15">
              {toast.ok ? "✓" : "!"}
            </span>
            {toast.message}
          </div>
        ))}
      </div>
    </CartContext.Provider>
  );
}
