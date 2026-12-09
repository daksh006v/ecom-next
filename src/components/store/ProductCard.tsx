"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { SerializedProduct } from "@/lib/services/product.service";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export default function ProductCard({
  product,
}: {
  product: SerializedProduct;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);
  const toggleWishlist = useWishlistStore((s) => s.toggle);

  const wishlisted = wishlistHydrated && wishlistIds.includes(product.id);
  const imageUrl =
    product.images[0] ||
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop&auto=format&q=80";

  const handleQuickAdd = () => {
    if (product.stock <= 0) return;
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: imageUrl,
      variant: product.variants[0] || "Standard",
      quantity: 1,
      stock: product.stock,
    });
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <Link href={`/products/${product.id}`} className="block h-full w-full">
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        </Link>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute right-3 top-3 rounded-full p-2 shadow-sm transition ${
            wishlisted
              ? "bg-rose-500 text-white"
              : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500"
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
        </button>

        {product.stock <= 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-slate-900/85 px-2.5 py-1 text-xs font-medium text-white">
            Out of Stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="truncate font-medium uppercase tracking-wide">
            {product.brand}
          </span>
          <span className="flex shrink-0 items-center gap-1 text-amber-500">
            <Star className="h-3.5 w-3.5 fill-current" />
            <span className="font-medium text-slate-700">
              {product.rating.toFixed(1)}
            </span>
          </span>
        </div>

        <Link
          href={`/products/${product.id}`}
          className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900 hover:text-sky-600"
        >
          {product.name}
        </Link>

        <p className="mt-1 text-xs text-slate-400">
          {product.category} &middot; {product.subCategory}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <span className="text-lg font-bold text-slate-900">
            ${product.price.toFixed(2)}
          </span>
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={handleQuickAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
