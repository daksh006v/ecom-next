"use server";

import { getSessionUser } from "@/lib/auth-helpers";
import {
  CartItemPayload,
  clearUserCart,
  IncomingCartItem,
  mergeGuestCartWithUserCart,
  replaceUserCart,
} from "@/lib/services/cart.service";

export async function syncCartAction(
  guestItems: IncomingCartItem[]
): Promise<{ success: boolean; items: CartItemPayload[] }> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, items: [] };
  }

  try {
    const items = await mergeGuestCartWithUserCart(user.id, guestItems);
    return { success: true, items };
  } catch {
    return { success: false, items: [] };
  }
}

export async function saveCartAction(
  items: IncomingCartItem[]
): Promise<{ success: boolean; items: CartItemPayload[] }> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, items: [] };
  }

  try {
    const updated = await replaceUserCart(user.id, items);
    return { success: true, items: updated };
  } catch {
    return { success: false, items: [] };
  }
}

export async function clearServerCartAction(): Promise<{ success: boolean }> {
  const user = await getSessionUser();
  if (!user) return { success: false };
  try {
    await clearUserCart(user.id);
    return { success: true };
  } catch {
    return { success: false };
  }
}
