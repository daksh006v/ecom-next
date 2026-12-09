import Link from "next/link";
import { Suspense } from "react";
import { getProducts } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";
import ProductToolbar from "@/components/store/ProductToolbar";

export const revalidate = 60;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    page?: string;
    sort?: string;
    category?: string;
    subCategory?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
}) {
  const params = await searchParams;
  const currentPage = Math.max(1, Number(params.page) || 1);

  const data = await getProducts({
    search: params.search,
    category: params.category,
    subCategory: params.subCategory,
    brand: params.brand,
    minPrice: params.minPrice ? Number(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
    sort: params.sort,
    page: currentPage,
    limit: 12,
  });

  const buildPageHref = (pageNum: number) => {
    const sp = new URLSearchParams();
    if (params.search) sp.set("search", params.search);
    if (params.sort) sp.set("sort", params.sort);
    if (params.category) sp.set("category", params.category);
    if (params.subCategory) sp.set("subCategory", params.subCategory);
    if (params.brand) sp.set("brand", params.brand);
    if (params.minPrice) sp.set("minPrice", params.minPrice);
    if (params.maxPrice) sp.set("maxPrice", params.maxPrice);
    sp.set("page", String(pageNum));
    return `/products?${sp.toString()}`;
  };

  return (
    <div>
      <Suspense fallback={<div className="mb-6 h-16 animate-pulse rounded-2xl bg-slate-200" />}>
        <ProductToolbar total={data.total} />
      </Suspense>

      {data.products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            No products found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Try adjusting your search or filter criteria.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Clear Filters
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {data.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Pagination */}
          {data.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              {currentPage > 1 && (
                <Link
                  href={buildPageHref(currentPage - 1)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Previous
                </Link>
              )}
              <span className="px-3 text-sm text-slate-600">
                Page {data.page} of {data.totalPages}
              </span>
              {currentPage < data.totalPages && (
                <Link
                  href={buildPageHref(currentPage + 1)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Next
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
