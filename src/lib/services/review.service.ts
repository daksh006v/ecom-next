import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Review } from "@/models/Review";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";
import { ReviewInput } from "@/lib/validations/review";

export interface SerializedReview {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export async function recalculateProductRating(productId: string): Promise<void> {
  const agg = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const avgRating = agg[0]?.avgRating ? Number(agg[0].avgRating.toFixed(1)) : 0;
  const numReviews = agg[0]?.count ?? 0;

  await Product.findByIdAndUpdate(productId, {
    rating: avgRating,
    numReviews,
  });
}

export async function getProductReviews(productId: string): Promise<SerializedReview[]> {
  if (!mongoose.Types.ObjectId.isValid(productId)) return [];
  await connectToDatabase();

  const docs = await Review.find({ product: productId })
    .populate("user", "name")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((d) => {
    const userObj = d.user as unknown as { _id?: unknown; name?: string } | null;
    return {
      id: String(d._id),
      productId: String(d.product),
      userId: String(userObj?._id ?? d.user),
      userName: userObj?.name ?? "Customer",
      rating: d.rating,
      comment: d.comment,
      createdAt: new Date(d.createdAt).toISOString(),
      updatedAt: new Date(d.updatedAt).toISOString(),
    };
  });
}

export async function hasDeliveredOrderForProduct(
  userId: string,
  productId: string
): Promise<boolean> {
  if (
    !mongoose.Types.ObjectId.isValid(userId) ||
    !mongoose.Types.ObjectId.isValid(productId)
  ) {
    return false;
  }
  await connectToDatabase();
  const exists = await Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": productId,
  });
  return Boolean(exists);
}

export async function upsertUserReview(
  userId: string,
  productId: string,
  input: ReviewInput
): Promise<{ success: boolean; error?: string; status?: number }> {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return { success: false, error: "Invalid product ID", status: 400 };
  }
  await connectToDatabase();

  const canReview = await hasDeliveredOrderForProduct(userId, productId);
  if (!canReview) {
    return {
      success: false,
      error: "Only customers with a delivered order for this product can write a review",
      status: 403,
    };
  }

  await Review.findOneAndUpdate(
    { product: productId, user: userId },
    { $set: { rating: input.rating, comment: input.comment } },
    { upsert: true, new: true, runValidators: true }
  );

  await recalculateProductRating(productId);
  return { success: true };
}

export async function deleteUserReview(
  userId: string,
  reviewId: string,
  isAdmin = false
): Promise<{ success: boolean; productId?: string; error?: string; status?: number }> {
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    return { success: false, error: "Invalid review ID", status: 400 };
  }
  await connectToDatabase();

  const review = await Review.findById(reviewId);
  if (!review) {
    return { success: false, error: "Review not found", status: 404 };
  }

  if (!isAdmin && String(review.user) !== userId) {
    return { success: false, error: "Forbidden", status: 403 };
  }

  const productId = String(review.product);
  await review.deleteOne();
  await recalculateProductRating(productId);
  return { success: true, productId };
}

export async function getAllReviewsAdmin(page = 1, limit = 20) {
  await connectToDatabase();
  const safePage = Math.max(1, page);
  const skip = (safePage - 1) * limit;

  const [docs, total] = await Promise.all([
    Review.find()
      .populate("user", "name email")
      .populate("product", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Review.countDocuments(),
  ]);

  return {
    reviews: docs.map((d) => {
      const u = d.user as unknown as { name?: string; email?: string } | null;
      const p = d.product as unknown as { _id?: unknown; name?: string } | null;
      return {
        id: String(d._id),
        productId: String(p?._id ?? d.product),
        productName: p?.name ?? "Deleted Product",
        userName: u?.name ?? "Unknown",
        userEmail: u?.email ?? "",
        rating: d.rating,
        comment: d.comment,
        createdAt: new Date(d.createdAt).toISOString(),
      };
    }),
    total,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}
