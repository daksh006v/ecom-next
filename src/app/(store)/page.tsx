import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, CreditCard } from "lucide-react";
import {
  getCategoriesWithCounts,
  getFeaturedProducts,
  getNewArrivals,
} from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function HomePage() {
  const [featured, newArrivals, categories] = await Promise.all([
    getFeaturedProducts(4),
    getNewArrivals(8),
    getCategoriesWithCounts(),
  ]);

  const storeName = process.env.NEXT_PUBLIC_STORE_NAME || "NovaMart";

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-sky-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-sky-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sky-300">
              {storeName} Storefront
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Everyday Essentials, Delivered to Your Door
            </h1>
            <p className="mt-4 text-lg text-slate-300">
              Discover curated products across Electronics, Home, Food, Health,
              and more with fast Cash on Delivery checkout.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-400"
              >
                Shop All Products <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Browse Categories
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
        <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5">
          <Truck className="h-6 w-6 shrink-0 text-sky-600" />
          <div>
            <h3 className="font-semibold text-slate-900">Free Shipping</h3>
            <p className="mt-1 text-sm text-slate-500">
              Free delivery on all orders over $50.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5">
          <CreditCard className="h-6 w-6 shrink-0 text-sky-600" />
          <div>
            <h3 className="font-semibold text-slate-900">Cash on Delivery</h3>
            <p className="mt-1 text-sm text-slate-500">
              Pay conveniently when your order arrives at your doorstep.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5">
          <ShieldCheck className="h-6 w-6 shrink-0 text-sky-600" />
          <div>
            <h3 className="font-semibold text-slate-900">7-Day Returns</h3>
            <p className="mt-1 text-sm text-slate-500">
              Easy return requests directly from your order history.
            </p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">
            Shop by Category
          </h2>
          <Link
            href="/categories"
            className="text-sm font-semibold text-sky-600 hover:underline"
          >
            View all
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.slice(0, 6).map((cat) => (
            <Link
              key={cat.name}
              href={`/categories/${encodeURIComponent(cat.name)}`}
              className="group rounded-2xl border border-slate-200 bg-white p-4 text-center transition hover:border-sky-300 hover:shadow-sm"
            >
              <p className="font-semibold text-slate-900 group-hover:text-sky-600">
                {cat.name}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {cat.count} products
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">
              Featured Products
            </h2>
            <Link
              href="/products?sort=rating"
              className="text-sm font-semibold text-sky-600 hover:underline"
            >
              See top rated
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">New Arrivals</h2>
          <Link
            href="/products"
            className="text-sm font-semibold text-sky-600 hover:underline"
          >
            Browse all
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
