import { NextRequest } from "next/server";
import { getProductReviews } from "@/lib/services/review.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const reviews = await getProductReviews(id);
    return Response.json({ reviews }, { status: 200 });
  } catch {
    return Response.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}
