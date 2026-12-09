import { Star, ShieldCheck } from "lucide-react";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  getProductReviews,
  hasDeliveredOrderForProduct,
} from "@/lib/services/review.service";
import ReviewForm from "@/components/store/ReviewForm";

export default async function ReviewSection({
  productId,
  avgRating,
  numReviews,
}: {
  productId: string;
  avgRating: number;
  numReviews: number;
}) {
  const [reviews, user] = await Promise.all([
    getProductReviews(productId),
    getSessionUser(),
  ]);

  const canReview = user
    ? await hasDeliveredOrderForProduct(user.id, productId)
    : false;

  const existingUserReview = user
    ? reviews.find((r) => r.userId === user.id) ?? null
    : null;

  return (
    <section className="mt-12 border-t border-slate-200 pt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Customer Reviews
          </h2>
          <div className="mt-1 flex items-center gap-2 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
              <Star className="h-4 w-4 fill-current" />
              {avgRating.toFixed(1)}
            </span>
            <span>({numReviews} total reviews)</span>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1">
          {canReview ? (
            <ReviewForm
              productId={productId}
              existingReview={existingUserReview}
            />
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
              {user
                ? "Only customers who have received a delivered order for this product can leave a verified review."
                : "Sign in and purchase this product to leave a verified review."}
            </div>
          )}
        </div>

        <div className="space-y-4 lg:col-span-2">
          {reviews.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
              No written reviews yet. Be the first verified buyer to review!
            </p>
          ) : (
            reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {review.userName}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified Purchase
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-0.5 text-amber-500">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-4 w-4 ${
                        s <= review.rating ? "fill-current" : "text-slate-200"
                      }`}
                    />
                  ))}
                </div>

                <p className="mt-2 text-sm text-slate-700">{review.comment}</p>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
