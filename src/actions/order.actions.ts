"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  placeOrderFromCart,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import { checkoutSchema, CheckoutInput } from "@/lib/validations/checkout";
import { orderStatusUpdateSchema } from "@/lib/validations/order";
import { OrderStatus } from "@/lib/order-status";
import { ActionResult } from "@/actions/auth.actions";

export async function placeOrderAction(
  data: CheckoutInput
): Promise<ActionResult<{ orderId: string }>> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Please sign in to place an order." };
  }

  const parsed = checkoutSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the shipping address errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let createdOrderId: string | null = null;
  try {
    const result = await placeOrderFromCart(user.id, parsed.data);
    if (!result.success || !result.order) {
      return {
        success: false,
        message: result.error || "Could not place order.",
      };
    }
    createdOrderId = result.order.id;
  } catch {
    return {
      success: false,
      message: "An unexpected error occurred while placing your order.",
    };
  }

  revalidatePath("/orders");
  revalidatePath("/products");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/products");

  redirect(`/orders/${createdOrderId}/success`);
}

export async function userUpdateOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus,
  note?: string
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }

  const parsed = orderStatusUpdateSchema.safeParse({ status: nextStatus, note });
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid status update request.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await transitionOrderStatus({
      orderId,
      nextStatus: parsed.data.status,
      actorId: user.id,
      actorRole: "USER",
      note: parsed.data.note,
    });

    if (!result.success) {
      return {
        success: false,
        message: result.error || "Could not update order status.",
      };
    }

    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/products");

    return {
      success: true,
      message: `Order updated to ${parsed.data.status}.`,
    };
  } catch {
    return {
      success: false,
      message: "Failed to update order status.",
    };
  }
}

export async function adminUpdateOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus,
  note?: string
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Admin access required." };
  }

  const parsed = orderStatusUpdateSchema.safeParse({ status: nextStatus, note });
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid status update request.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await transitionOrderStatus({
      orderId,
      nextStatus: parsed.data.status,
      actorId: user.id,
      actorRole: "ADMIN",
      note: parsed.data.note,
    });

    if (!result.success) {
      return {
        success: false,
        message: result.error || "Could not update order status.",
      };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/products");

    return {
      success: true,
      message: `Order status changed to ${parsed.data.status}.`,
    };
  } catch {
    return {
      success: false,
      message: "Failed to update order status.",
    };
  }
}
