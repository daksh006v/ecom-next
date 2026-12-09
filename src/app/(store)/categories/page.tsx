import Link from "next/link";
import { getCategoriesWithCounts } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesPage() {
  const categories = await getCategoriesWithCounts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">All Categories</h1>
      <p className="mt-2 text-sm text-slate-600">
        Explore our catalog by category or jump straight into a subcategory.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.name}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <Link
                href={`/categories/${encodeURIComponent(cat.name)}`}
                className="text-lg font-bold text-slate-900 hover:text-sky-600"
              >
                {cat.name}
              </Link>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                {cat.count} items
              </span>
            </div>

            {cat.subCategories.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {cat.subCategories.slice(0, 8).map((sub) => (
                  <Link
                    key={sub}
                    href={`/categories/${encodeURIComponent(
                      cat.name
                    )}/${encodeURIComponent(sub)}`}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-sky-300 hover:text-sky-600"
                  >
                    {sub}
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
