import { NextRequest } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  getUserCart,
  mergeGuestCartWithUserCart,
  replaceUserCart,
} from "@/lib/services/cart.service";

const cartBodySchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().min(1),
      variant: z.string().optional(),
      quantity: z.number().int().min(1),
    })
  ),
  merge: z.boolean().optional(),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const items = await getUserCart(user.id);
    return Response.json({ items }, { status: 200 });
  } catch {
    return Response.json({ error: "Failed to fetch cart" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Malformed JSON body" }, { status: 400 });
  }

  const parsed = cartBodySchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const items = parsed.data.merge
      ? await mergeGuestCartWithUserCart(user.id, parsed.data.items)
      : await replaceUserCart(user.id, parsed.data.items);
    return Response.json({ items }, { status: 200 });
  } catch {
    return Response.json({ error: "Failed to update cart" }, { status: 500 });
  }
}
