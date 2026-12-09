import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";

export interface CartItemPayload {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
}

export interface IncomingCartItem {
  productId: string;
  variant?: string;
  quantity: number;
}

async function hydrateCartItems(
  rawItems: { product: mongoose.Types.ObjectId | string; variant: string; quantity: number }[]
): Promise<{
  validDocs: { product: mongoose.Types.ObjectId; variant: string; quantity: number }[];
  hydrated: CartItemPayload[];
}> {
  const productIds = rawItems
    .map((item) => String(item.product))
    .filter((id) => mongoose.Types.ObjectId.isValid(id));

  if (productIds.length === 0) {
    return { validDocs: [], hydrated: [] };
  }

  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  }).lean();

  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const validDocs: { product: mongoose.Types.ObjectId; variant: string; quantity: number }[] = [];
  const hydrated: CartItemPayload[] = [];

  for (const item of rawItems) {
    const prod = productMap.get(String(item.product));
    if (!prod || prod.stock <= 0) continue;

    const clampedQty = Math.min(Math.max(1, Math.floor(item.quantity)), prod.stock);
    const variant = item.variant || (prod.variants?.[0] ?? "Standard");

    validDocs.push({
      product: prod._id as mongoose.Types.ObjectId,
      variant,
      quantity: clampedQty,
    });

    hydrated.push({
      productId: String(prod._id),
      name: prod.name,
      price: prod.price,
      image: prod.images?.[0] ?? "",
      variant,
      quantity: clampedQty,
      stock: prod.stock,
    });
  }

  return { validDocs, hydrated };
}

export async function getUserCart(userId: string): Promise<CartItemPayload[]> {
  await connectToDatabase();
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) return [];

  const { hydrated } = await hydrateCartItems(
    cart.items.map((i) => ({
      product: i.product,
      variant: i.variant,
      quantity: i.quantity,
    }))
  );
  return hydrated;
}

export async function replaceUserCart(
  userId: string,
  items: IncomingCartItem[]
): Promise<CartItemPayload[]> {
  await connectToDatabase();
  const { validDocs, hydrated } = await hydrateCartItems(
    items.map((i) => ({
      product: i.productId,
      variant: i.variant || "Standard",
      quantity: i.quantity,
    }))
  );

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: validDocs } },
    { upsert: true, new: true }
  );

  return hydrated;
}

export async function mergeGuestCartWithUserCart(
  userId: string,
  guestItems: IncomingCartItem[]
): Promise<CartItemPayload[]> {
  await connectToDatabase();
  const existingCart = await Cart.findOne({ user: userId }).lean();

  const mergedMap = new Map<
    string,
    { product: string; variant: string; quantity: number }
  >();

  for (const item of existingCart?.items ?? []) {
    const key = `${String(item.product)}::${item.variant || "Standard"}`;
    mergedMap.set(key, {
      product: String(item.product),
      variant: item.variant || "Standard",
      quantity: item.quantity,
    });
  }

  for (const gItem of guestItems) {
    if (!mongoose.Types.ObjectId.isValid(gItem.productId)) continue;
    const variant = gItem.variant || "Standard";
    const key = `${gItem.productId}::${variant}`;
    const prev = mergedMap.get(key);
    if (prev) {
      prev.quantity += Math.max(1, Math.floor(gItem.quantity));
    } else {
      mergedMap.set(key, {
        product: gItem.productId,
        variant,
        quantity: Math.max(1, Math.floor(gItem.quantity)),
      });
    }
  }

  const { validDocs, hydrated } = await hydrateCartItems(Array.from(mergedMap.values()));

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: validDocs } },
    { upsert: true, new: true }
  );

  return hydrated;
}

export async function clearUserCart(userId: string): Promise<void> {
  await connectToDatabase();
  await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });
}
