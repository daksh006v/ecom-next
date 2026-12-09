import Link from "next/link";
import { getProducts } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function CategorySlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const currentPage = Math.max(1, Number(sp.page) || 1);

  const category = slug[0] ? decodeURIComponent(slug[0]) : undefined;
  const subCategory = slug[1] ? decodeURIComponent(slug[1]) : undefined;

  const data = await getProducts({
    category,
    subCategory,
    page: currentPage,
    limit: 12,
  });

  const basePath = `/categories/${slug.map(encodeURIComponent).join("/")}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="mb-4 flex items-center gap-2 text-xs text-slate-500">
        <Link href="/categories" className="hover:text-sky-600">
          Categories
        </Link>
        {category && (
          <>
            <span>/</span>
            <Link
              href={`/categories/${encodeURIComponent(category)}`}
              className="capitalize hover:text-sky-600"
            >
              {category}
            </Link>
          </>
        )}
        {subCategory && (
          <>
            <span>/</span>
            <span className="font-medium capitalize text-slate-800">
              {subCategory}
            </span>
          </>
        )}
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold capitalize text-slate-900">
            {subCategory || category || "Category"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {data.total} products found
          </p>
        </div>
        <Link
          href="/products"
          className="text-sm font-semibold text-sky-600 hover:underline"
        >
          Filter all products &rarr;
        </Link>
      </div>

      {data.products.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-800">
            No products in this category yet.
          </p>
          <Link
            href="/categories"
            className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Back to Categories
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {data.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {data.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              {currentPage > 1 && (
                <Link
                  href={`${basePath}?page=${currentPage - 1}`}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Previous
                </Link>
              )}
              <span className="text-sm text-slate-600">
                Page {data.page} of {data.totalPages}
              </span>
              {currentPage < data.totalPages && (
                <Link
                  href={`${basePath}?page=${currentPage + 1}`}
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
