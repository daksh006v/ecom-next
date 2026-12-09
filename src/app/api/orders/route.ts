import { NextRequest } from "next/server";
import { getSessionUser } from "@/lib/auth-helpers";
import { getAdminOrders, getUserOrders } from "@/lib/services/order.service";

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? undefined;

    if (user.role === "ADMIN") {
      const search = searchParams.get("search") ?? undefined;
      const page = searchParams.get("page") ? Number(searchParams.get("page")) : 1;
      const result = await getAdminOrders({ status, search, page });
      return Response.json(result, { status: 200 });
    }

    const orders = await getUserOrders(user.id, status);
    return Response.json({ orders }, { status: 200 });
  } catch {
    return Response.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
