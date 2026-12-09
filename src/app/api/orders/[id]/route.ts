import { NextRequest } from "next/server";
import { getSessionUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const user = await getSessionUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const { order, forbidden } = await getOrderById(id, user.id, user.role);
    if (forbidden) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    if (!order) {
      return Response.json({ error: "Order not found" }, { status: 404 });
    }
    return Response.json({ order }, { status: 200 });
  } catch {
    return Response.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}
