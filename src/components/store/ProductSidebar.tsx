"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, RotateCcw } from "lucide-react";

export default function ProductSidebar({
  categories,
  subCategories,
  brands,
}: {
  categories: string[];
  subCategories: string[];
  brands: string[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") ?? "";
  const activeSubCategory = searchParams.get("subCategory") ?? "";
  const activeBrand = searchParams.get("brand") ?? "";
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
  };

  const applyPrice = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (minPrice) params.set("minPrice", minPrice);
    else params.delete("minPrice");
    if (maxPrice) params.set("maxPrice", maxPrice);
    else params.delete("maxPrice");
    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
  };

  const clearAll = () => {
    setMinPrice("");
    setMaxPrice("");
    router.push("/products");
  };

  return (
    <aside className="w-full shrink-0 space-y-6 rounded-2xl border border-slate-200 bg-white p-5 lg:w-64">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-900">
          <Filter className="h-4 w-4 text-sky-600" />
          Filters
        </h2>
        <button
          type="button"
          onClick={clearAll}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-sky-600"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      {/* Category */}
      <div>
        <label
          htmlFor="filter-category"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
        >
          Category
        </label>
        <select
          id="filter-category"
          value={activeCategory}
          onChange={(e) => updateParam("category", e.target.value)}
          className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-sky-500 focus:outline-none"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Subcategory */}
      <div>
        <label
          htmlFor="filter-subcategory"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
        >
          Subcategory
        </label>
        <select
          id="filter-subcategory"
          value={activeSubCategory}
          onChange={(e) => updateParam("subCategory", e.target.value)}
          className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-sky-500 focus:outline-none"
        >
          <option value="">All Subcategories</option>
          {subCategories.map((sub) => (
            <option key={sub} value={sub}>
              {sub}
            </option>
          ))}
        </select>
      </div>

      {/* Brand */}
      <div>
        <label
          htmlFor="filter-brand"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
        >
          Brand
        </label>
        <select
          id="filter-brand"
          value={activeBrand}
          onChange={(e) => updateParam("brand", e.target.value)}
          className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-sky-500 focus:outline-none"
        >
          <option value="">All Brands</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <form onSubmit={applyPrice} className="space-y-2">
        <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Price Range ($)
        </span>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min"
            aria-label="Minimum price"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm"
          />
          <span className="text-slate-400">-</span>
          <input
            type="number"
            min={0}
            placeholder="Max"
            aria-label="Maximum price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          Apply Price
        </button>
      </form>
    </aside>
  );
}
