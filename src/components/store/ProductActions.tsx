"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Heart, Minus, Plus, ShoppingCart, Check } from "lucide-react";
import { SerializedProduct } from "@/lib/services/product.service";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export default function ProductActions({
  product,
}: {
  product: SerializedProduct;
}) {
  const router = useRouter();
  const variants =
    product.variants.length > 0 ? product.variants : ["Standard"];
  const [selectedVariant, setSelectedVariant] = useState(variants[0]);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);
  const toggleWishlist = useWishlistStore((s) => s.toggle);

  const wishlisted = wishlistHydrated && wishlistIds.includes(product.id);
  const outOfStock = product.stock <= 0;

  const handleAddToCart = () => {
    if (outOfStock) return;
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "",
      variant: selectedVariant,
      quantity,
      stock: product.stock,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div className="space-y-5">
      {/* Variant Selector */}
      <div>
        <span className="block text-sm font-medium text-slate-700">
          Variant
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {variants.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setSelectedVariant(v)}
              className={`rounded-lg border px-3.5 py-1.5 text-sm font-medium transition ${
                selectedVariant === v
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Quantity Selector */}
      <div>
        <span className="block text-sm font-medium text-slate-700">
          Quantity
        </span>
        <div className="mt-2 inline-flex items-center rounded-lg border border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={outOfStock || quantity <= 1}
            aria-label="Decrease quantity"
            className="p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-[2.5rem] text-center text-sm font-semibold">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() =>
              setQuantity((q) => Math.min(product.stock, q + 1))
            }
            disabled={outOfStock || quantity >= product.stock}
            aria-label="Increase quantity"
            className="p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAddToCart}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
        >
          {addedFeedback ? (
            <>
              <Check className="h-4 w-4" /> Added to Cart
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              {outOfStock ? "Out of Stock" : "Add to Cart"}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${
            wishlisted
              ? "border-rose-200 bg-rose-50 text-rose-600"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
          {wishlisted ? "Wishlisted" : "Wishlist"}
        </button>
      </div>

      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to previous page
      </button>
    </div>
  );
}
