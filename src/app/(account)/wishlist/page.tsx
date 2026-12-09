"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCartStore } from "@/lib/stores/cart.store";
import { SerializedProduct } from "@/lib/services/product.service";

export default function WishlistPage() {
  const productIds = useWishlistStore((s) => s.productIds);
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const remove = useWishlistStore((s) => s.remove);
  const addItem = useCartStore((s) => s.addItem);

  const [products, setProducts] = useState<SerializedProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasHydrated) return;
    if (productIds.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    Promise.all(
      productIds.map((id) =>
        fetch(`/api/products/${id}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => d?.product ?? null)
          .catch(() => null)
      )
    ).then((results) => {
      if (!cancelled) {
        setProducts(results.filter(Boolean));
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [productIds, hasHydrated]);

  if (!hasHydrated || loading) {
    return <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">My Wishlist</h1>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Heart className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-base font-semibold text-slate-800">
            Your wishlist is empty
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Discover Products
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const img =
              product.images[0] ||
              "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop";
            return (
              <div
                key={product.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4"
              >
                <Link
                  href={`/products/${product.id}`}
                  className="relative aspect-square overflow-hidden rounded-xl bg-slate-100"
                >
                  <Image
                    src={img}
                    alt={product.name}
                    fill
                    sizes="300px"
                    className="object-cover"
                  />
                </Link>
                <Link
                  href={`/products/${product.id}`}
                  className="mt-3 font-semibold text-slate-900 hover:text-sky-600"
                >
                  {product.name}
                </Link>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  ${product.price.toFixed(2)}
                </p>

                <div className="mt-auto flex gap-2 pt-4">
                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={() =>
                      addItem({
                        productId: product.id,
                        name: product.name,
                        price: product.price,
                        image: img,
                        variant: product.variants[0] || "Standard",
                        quantity: 1,
                        stock: product.stock,
                      })
                    }
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-900 py-2 text-xs font-semibold text-white hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" /> Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(product.id)}
                    aria-label="Remove from wishlist"
                    className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
