"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  deleteUserReview,
  upsertUserReview,
} from "@/lib/services/review.service";
import { reviewSchema } from "@/lib/validations/review";
import { ActionResult } from "@/actions/auth.actions";

export async function submitReviewAction(
  productId: string,
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Please sign in to submit a review." };
  }

  const parsed = reviewSchema.safeParse({
    rating: formData.get("rating"),
    comment: formData.get("comment"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the errors below.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await upsertUserReview(user.id, productId, parsed.data);
    if (!result.success) {
      return {
        success: false,
        message: result.error || "Unable to submit review.",
      };
    }

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return {
      success: true,
      message: "Your review has been saved.",
    };
  } catch {
    return {
      success: false,
      message: "Failed to submit review. Please try again.",
    };
  }
}

export async function deleteReviewAction(
  reviewId: string,
  productId?: string
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }

  try {
    const result = await deleteUserReview(
      user.id,
      reviewId,
      user.role === "ADMIN"
    );
    if (!result.success) {
      return {
        success: false,
        message: result.error || "Unable to delete review.",
      };
    }

    const pid = productId || result.productId;
    if (pid) {
      revalidatePath(`/products/${pid}`);
    }
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return { success: true, message: "Review deleted." };
  } catch {
    return { success: false, message: "Failed to delete review." };
  }
}
