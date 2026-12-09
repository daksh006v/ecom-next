"use client";

import { useEffect, useRef } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";

function CartSyncManager() {
  const { status, data: session } = useSession();
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const items = useCartStore((s) => s.items);
  const setItems = useCartStore((s) => s.setItems);
  const syncedUserIdRef = useRef<string | null>(null);
  const isInitialSyncDoneRef = useRef(false);

  // Sync guest cart with DB upon login
  useEffect(() => {
    if (!hasHydrated) return;

    if (status === "authenticated" && session?.user?.id) {
      if (syncedUserIdRef.current === session.user.id) return;
      syncedUserIdRef.current = session.user.id;

      const localItems = useCartStore.getState().items;
      fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merge: true,
          items: localItems.map((i) => ({
            productId: i.productId,
            variant: i.variant,
            quantity: i.quantity,
          })),
        }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.items) {
            setItems(data.items);
          }
          isInitialSyncDoneRef.current = true;
        })
        .catch(() => {
          isInitialSyncDoneRef.current = true;
        });
    } else if (status === "unauthenticated") {
      if (syncedUserIdRef.current !== null) {
        // User just logged out; clear local cart cache
        useCartStore.getState().clearCart();
        syncedUserIdRef.current = null;
        isInitialSyncDoneRef.current = false;
      }
    }
  }, [status, session?.user?.id, hasHydrated, setItems]);

  // Persist subsequent cart edits to DB while logged in
  useEffect(() => {
    if (
      !hasHydrated ||
      status !== "authenticated" ||
      !session?.user?.id ||
      !isInitialSyncDoneRef.current
    ) {
      return;
    }

    const timer = setTimeout(() => {
      fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merge: false,
          items: items.map((i) => ({
            productId: i.productId,
            variant: i.variant,
            quantity: i.quantity,
          })),
        }),
      }).catch(() => {});
    }, 250);

    return () => clearTimeout(timer);
  }, [items, hasHydrated, status, session?.user?.id]);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <CartSyncManager />
      {children}
    </SessionProvider>
  );
}
