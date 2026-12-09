import { NextRequest } from "next/server";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/services/product.service";
import { productSchema } from "@/lib/validations/product";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id);
    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }
    return Response.json({ product }, { status: 200 });
  } catch {
    return Response.json(
      { error: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

async function handleUpdate(request: NextRequest, context: RouteContext, isPartial: boolean) {
  const user = await getSessionUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Malformed JSON body" }, { status: 400 });
  }

  const schema = isPartial ? productSchema.partial() : productSchema;
  const parsed = schema.safeParse(body);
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
    const { id } = await context.params;
    const updated = await updateProduct(id, parsed.data);
    if (!updated) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }
    return Response.json({ product: updated }, { status: 200 });
  } catch {
    return Response.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return handleUpdate(request, context, false);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return handleUpdate(request, context, true);
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const user = await getSessionUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const result = await deleteProduct(id);
    if (!result.deleted) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }
    return new Response(null, { status: 204 });
  } catch {
    return Response.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
