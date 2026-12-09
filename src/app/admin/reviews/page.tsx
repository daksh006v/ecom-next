import Link from "next/link";
import { Star } from "lucide-react";
import { getAllReviewsAdmin } from "@/lib/services/review.service";
import AdminDeleteReviewButton from "@/components/admin/AdminDeleteReviewButton";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const data = await getAllReviewsAdmin(page, 20);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Reviews</h1>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Comment</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.reviews.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-slate-400"
                  >
                    No customer reviews yet.
                  </td>
                </tr>
              ) : (
                data.reviews.map((rev) => (
                  <tr key={rev.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      <Link
                        href={`/products/${rev.productId}`}
                        className="hover:text-indigo-600 hover:underline"
                      >
                        {rev.productName}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800">
                        {rev.userName}
                      </p>
                      <p className="text-xs text-slate-400">{rev.userEmail}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {rev.rating}
                      </span>
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-slate-600">
                      {rev.comment}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <AdminDeleteReviewButton
                        reviewId={rev.id}
                        productId={rev.productId}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
