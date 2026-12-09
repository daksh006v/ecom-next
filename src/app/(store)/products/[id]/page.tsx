import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star, PackageCheck, AlertCircle } from "lucide-react";
import {
  getProductById,
  getProducts,
} from "@/lib/services/product.service";
import ProductActions from "@/components/store/ProductActions";
import ReviewSection from "@/components/store/ReviewSection";
import RelatedProducts from "@/components/store/RelatedProducts";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const { products } = await getProducts({ limit: 20, sort: "rating" });
    return products.map((p) => ({ id: p.id }));
  } catch {
    return [];
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const mainImage =
    product.images[0] ||
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop&auto=format&q=80";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link href="/products" className="hover:text-sky-600">
          Products
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${encodeURIComponent(product.category)}`}
          className="hover:text-sky-600"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="font-medium text-slate-800">{product.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden rounded-2xl border border-slate-100 bg-slate-50">
          <Image
            src={mainImage}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            priority
          />
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
            {product.brand}
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-700">
              <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
              {product.rating.toFixed(1)}
            </span>
            <span className="text-slate-500">
              {product.numReviews} reviews
            </span>
          </div>

          <p className="mt-5 text-3xl font-extrabold text-slate-900">
            ${product.price.toFixed(2)}
          </p>

          <div className="mt-3">
            {product.stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                <PackageCheck className="h-4 w-4" />
                In Stock ({product.stock} available)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-600">
                <AlertCircle className="h-4 w-4" />
                Out of Stock
              </span>
            )}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-slate-600">
            {product.description}
          </p>

          <div className="mt-6 border-t border-slate-100 pt-6">
            <ProductActions product={product} />
          </div>
        </div>
      </div>

      {/* Reviews (Suspense Boundary) */}
      <Suspense
        fallback={
          <div className="mt-12 h-40 animate-pulse rounded-2xl bg-slate-100" />
        }
      >
        <ReviewSection
          productId={product.id}
          avgRating={product.rating}
          numReviews={product.numReviews}
        />
      </Suspense>

      {/* Related Products (Suspense Boundary) */}
      <Suspense
        fallback={
          <div className="mt-12 h-64 animate-pulse rounded-2xl bg-slate-100" />
        }
      >
        <RelatedProducts productId={product.id} category={product.category} />
      </Suspense>
    </div>
  );
}
