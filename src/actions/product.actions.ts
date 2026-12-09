"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import { productSchema, ProductFormValues } from "@/lib/validations/product";
import { ActionResult } from "@/actions/auth.actions";

function revalidateProductPaths(productId?: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories", "layout");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  if (productId) {
    revalidatePath(`/products/${productId}`);
    revalidatePath(`/admin/products/${productId}/edit`);
  }
}

export async function createProductAction(
  data: ProductFormValues
): Promise<ActionResult<{ id: string }>> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Admin access required." };
  }

  const parsed = productSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check all fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const product = await createProduct(parsed.data);
    revalidateProductPaths(product.id);
    return {
      success: true,
      message: "Product created successfully.",
      data: { id: product.id },
    };
  } catch {
    return {
      success: false,
      message: "Failed to create product. Please try again.",
    };
  }
}

export async function updateProductAction(
  id: string,
  data: ProductFormValues
): Promise<ActionResult<{ id: string }>> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Admin access required." };
  }

  const parsed = productSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check all fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await updateProduct(id, parsed.data);
    if (!updated) {
      return { success: false, message: "Product not found." };
    }
    revalidateProductPaths(id);
    return {
      success: true,
      message: "Product updated successfully.",
      data: { id: updated.id },
    };
  } catch {
    return {
      success: false,
      message: "Failed to update product. Please try again.",
    };
  }
}

export async function deleteProductAction(
  id: string
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Admin access required." };
  }

  try {
    const result = await deleteProduct(id);
    if (!result.deleted) {
      return { success: false, message: "Product not found." };
    }
    revalidateProductPaths(id);
    return {
      success: true,
      message: result.softDeleted
        ? "Product deactivated (preserved for existing orders)."
        : "Product deleted permanently.",
    };
  } catch {
    return {
      success: false,
      message: "Failed to delete product. Please try again.",
    };
  }
}
