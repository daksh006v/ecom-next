"use client";

import React, { useActionState, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import {
  deleteReviewAction,
  submitReviewAction,
} from "@/actions/review.actions";
import { ActionResult } from "@/actions/auth.actions";

export default function ReviewForm({
  productId,
  existingReview,
}: {
  productId: string;
  existingReview?: { id: string; rating: number; comment: string } | null;
}) {
  const [rating, setRating] = useState(existingReview?.rating ?? 5);
  const [comment, setComment] = useState(existingReview?.comment ?? "");
  const [deleting, setDeleting] = useState(false);

  const boundAction = submitReviewAction.bind(null, productId);
  const [state, formAction, isPending] = useActionState<
    ActionResult | null,
    FormData
  >(boundAction, null);

  const handleDelete = async () => {
    if (!existingReview) return;
    setDeleting(true);
    await deleteReviewAction(existingReview.id, productId);
    setComment("");
    setRating(5);
    setDeleting(false);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-900">
          {existingReview ? "Edit Your Review" : "Write a Verified Review"}
        </h3>
        {existingReview && (
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-100 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {deleting ? "Deleting..." : "Delete"}
          </button>
        )}
      </div>

      {state?.message && (
        <div
          role="alert"
          className={`mt-3 rounded-lg px-3 py-2 text-sm ${
            state.success
              ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {state.message}
        </div>
      )}

      <form action={formAction} className="mt-4 space-y-4">
        <div>
          <span className="block text-sm font-medium text-slate-700">
            Rating
          </span>
          <input type="hidden" name="rating" value={rating} />
          <div className="mt-1.5 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`Rate ${star} out of 5`}
                className="p-0.5 text-amber-500 transition hover:scale-110"
              >
                <Star
                  className={`h-6 w-6 ${
                    star <= rating ? "fill-current" : "text-slate-300"
                  }`}
                />
              </button>
            ))}
          </div>
          {state?.fieldErrors?.rating && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {state.fieldErrors.rating[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="review-comment"
            className="block text-sm font-medium text-slate-700"
          >
            Comment
          </label>
          <textarea
            id="review-comment"
            name="comment"
            rows={3}
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience with this product..."
            aria-describedby={
              state?.fieldErrors?.comment ? "review-comment-error" : undefined
            }
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
          {state?.fieldErrors?.comment && (
            <p
              id="review-comment-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {state.fieldErrors.comment[0]}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {isPending
            ? "Saving..."
            : existingReview
            ? "Update Review"
            : "Submit Review"}
        </button>
      </form>
    </div>
  );
}
