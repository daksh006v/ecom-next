import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Order, IOrder } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import { CheckoutInput } from "@/lib/validations/checkout";
import {
  ActorRole,
  canTransitionOrder,
  OrderStatus,
} from "@/lib/order-status";

export const FREE_SHIPPING_THRESHOLD = 50;
export const FLAT_SHIPPING_FEE = 5.99;

export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
}

export interface SerializedOrder {
  id: string;
  orderNumber: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  items: {
    productId: string;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }[];
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine: string;
    city: string;
    state: string;
    pincode: string;
  };
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: {
    status: OrderStatus;
    changedBy: string;
    role: ActorRole;
    note: string;
    changedAt: string;
  }[];
  deliveredAt: string | null;
  createdAt: string;
}

export function serializeOrder(doc: Record<string, unknown>): SerializedOrder {
  const userObj = doc.user as
    | { _id?: unknown; name?: string; email?: string }
    | mongoose.Types.ObjectId
    | string
    | null;

  const isPopulatedUser =
    userObj !== null &&
    typeof userObj === "object" &&
    "_id" in userObj &&
    "email" in userObj;

  const items = Array.isArray(doc.items)
    ? (doc.items as Record<string, unknown>[]).map((i) => ({
        productId: String(i.product ?? ""),
        name: String(i.name ?? ""),
        image: String(i.image ?? ""),
        price: Number(i.price ?? 0),
        variant: String(i.variant ?? "Standard"),
        quantity: Number(i.quantity ?? 1),
      }))
    : [];

  const history = Array.isArray(doc.statusHistory)
    ? (doc.statusHistory as Record<string, unknown>[]).map((h) => ({
        status: h.status as OrderStatus,
        changedBy: String(h.changedBy ?? ""),
        role: (h.role as ActorRole) ?? "USER",
        note: String(h.note ?? ""),
        changedAt: h.changedAt
          ? new Date(h.changedAt as string).toISOString()
          : new Date().toISOString(),
      }))
    : [];

  const addr = (doc.shippingAddress ?? {}) as Record<string, unknown>;

  return {
    id: String(doc._id),
    orderNumber: String(doc.orderNumber ?? ""),
    userId: isPopulatedUser ? String(userObj._id) : String(doc.user ?? ""),
    userName: isPopulatedUser ? String(userObj.name ?? "") : undefined,
    userEmail: isPopulatedUser ? String(userObj.email ?? "") : undefined,
    items,
    shippingAddress: {
      fullName: String(addr.fullName ?? ""),
      phone: String(addr.phone ?? ""),
      addressLine: String(addr.addressLine ?? ""),
      city: String(addr.city ?? ""),
      state: String(addr.state ?? ""),
      pincode: String(addr.pincode ?? ""),
    },
    subtotal: Number(doc.subtotal ?? 0),
    shippingFee: Number(doc.shippingFee ?? 0),
    total: Number(doc.total ?? 0),
    paymentMethod: "COD",
    status: doc.status as OrderStatus,
    statusHistory: history,
    deliveredAt: doc.deliveredAt
      ? new Date(doc.deliveredAt as string).toISOString()
      : null,
    createdAt: doc.createdAt
      ? new Date(doc.createdAt as string).toISOString()
      : new Date().toISOString(),
  };
}

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `ORD-${datePart}-${randPart}`;
}

export async function placeOrderFromCart(
  userId: string,
  shippingAddress: CheckoutInput
): Promise<{
  success: boolean;
  order?: SerializedOrder;
  error?: string;
  status?: number;
}> {
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return {
      success: false,
      error: "Your cart is empty. Please add items before checking out.",
      status: 400,
    };
  }

  const productIds = cart.items.map((i) => i.product);
  const products = await Product.find({ _id: { $in: productIds } }).lean();
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const orderItems: {
    product: mongoose.Types.ObjectId;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }[] = [];

  let subtotal = 0;

  for (const cartItem of cart.items) {
    const prod = productMap.get(String(cartItem.product));
    if (!prod || !prod.isActive) {
      return {
        success: false,
        error: "One or more products in your cart are no longer available.",
        status: 409,
      };
    }
    if (prod.stock < cartItem.quantity) {
      return {
        success: false,
        error: `Insufficient stock for "${prod.name}". Only ${prod.stock} left.`,
        status: 409,
      };
    }

    subtotal += prod.price * cartItem.quantity;
    orderItems.push({
      product: prod._id as mongoose.Types.ObjectId,
      name: prod.name,
      image: prod.images?.[0] ?? "",
      price: prod.price,
      variant: cartItem.variant || "Standard",
      quantity: cartItem.quantity,
    });
  }

  subtotal = Number(subtotal.toFixed(2));
  const shippingFee = calculateShippingFee(subtotal);
  const total = Number((subtotal + shippingFee).toFixed(2));

  // Atomically decrement stock for each item; rollback if any fails
  const decremented: { productId: mongoose.Types.ObjectId; quantity: number }[] =
    [];

  for (const item of orderItems) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.product, isActive: true, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
      { new: true }
    );
    if (!updated) {
      // Rollback any previously decremented items
      for (const prev of decremented) {
        await Product.findByIdAndUpdate(prev.productId, {
          $inc: { stock: prev.quantity },
        });
      }
      return {
        success: false,
        error: `Insufficient stock for "${item.name}". Please update your cart.`,
        status: 409,
      };
    }
    decremented.push({ productId: item.product, quantity: item.quantity });
  }

  const orderDoc = await Order.create({
    orderNumber: generateOrderNumber(),
    user: userId,
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: new mongoose.Types.ObjectId(userId),
        role: "USER",
        note: "Order placed (Cash on Delivery)",
        changedAt: new Date(),
      },
    ],
  });

  await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });

  return {
    success: true,
    order: serializeOrder(orderDoc.toObject() as unknown as Record<string, unknown>),
  };
}

export async function getUserOrders(userId: string, statusFilter?: string) {
  await connectToDatabase();
  const filter: Record<string, unknown> = { user: userId };

  if (statusFilter && statusFilter !== "ALL") {
    if (statusFilter === "ACTIVE") {
      filter.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
    } else if (statusFilter === "RETURNS") {
      filter.status = {
        $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"],
      };
    } else {
      filter.status = statusFilter;
    }
  }

  const docs = await Order.find(filter).sort({ createdAt: -1 }).lean();
  return docs.map((d) => serializeOrder(d as unknown as Record<string, unknown>));
}

export async function getAdminOrders(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectToDatabase();
  const { status, search, page = 1, limit = 15 } = params;

  const filter: Record<string, unknown> = {};
  if (status && status !== "ALL") {
    filter.status = status;
  }

  if (search && search.trim()) {
    const q = search.trim();
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const matchingUsers = await User.find({ email: regex }, { _id: 1 }).lean();
    const userIds = matchingUsers.map((u) => u._id);
    filter.$or = [{ orderNumber: regex }, { user: { $in: userIds } }];
  }

  const safePage = Math.max(1, page);
  const skip = (safePage - 1) * limit;

  const [docs, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders: docs.map((d) =>
      serializeOrder(d as unknown as Record<string, unknown>)
    ),
    total,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getOrderById(
  orderId: string,
  requesterId: string,
  requesterRole: ActorRole
): Promise<{ order: SerializedOrder | null; forbidden: boolean }> {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return { order: null, forbidden: false };
  }
  await connectToDatabase();

  const doc = await Order.findById(orderId).populate("user", "name email").lean();
  if (!doc) return { order: null, forbidden: false };

  const serialized = serializeOrder(doc as unknown as Record<string, unknown>);
  if (requesterRole !== "ADMIN" && serialized.userId !== requesterId) {
    return { order: null, forbidden: true };
  }

  return { order: serialized, forbidden: false };
}

async function restoreOrderStock(order: IOrder): Promise<void> {
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: item.quantity },
    });
  }
}

export async function transitionOrderStatus(params: {
  orderId: string;
  nextStatus: OrderStatus;
  actorId: string;
  actorRole: ActorRole;
  note?: string;
}): Promise<{
  success: boolean;
  order?: SerializedOrder;
  error?: string;
  statusCode?: number;
}> {
  const { orderId, nextStatus, actorId, actorRole, note } = params;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return { success: false, error: "Invalid order ID", statusCode: 400 };
  }

  await connectToDatabase();
  const existing = await Order.findById(orderId);
  if (!existing) {
    return { success: false, error: "Order not found", statusCode: 404 };
  }

  if (actorRole === "USER" && String(existing.user) !== actorId) {
    return { success: false, error: "Order not found", statusCode: 404 };
  }

  const check = canTransitionOrder(
    existing.status,
    nextStatus,
    actorRole,
    existing.deliveredAt
  );
  if (!check.allowed) {
    return {
      success: false,
      error: check.error || "Invalid order status transition",
      statusCode: 409,
    };
  }

  const trimmedNote = note?.trim() ?? "";
  if (check.reasonRequired && trimmedNote.length < 3) {
    return {
      success: false,
      error: "Please provide a short reason (at least 3 characters).",
      statusCode: 400,
    };
  }

  const updateFields: Record<string, unknown> = {
    status: nextStatus,
  };
  if (nextStatus === "DELIVERED") {
    updateFields.deliveredAt = new Date();
  }

  const updated = await Order.findOneAndUpdate(
    { _id: orderId, status: existing.status },
    {
      $set: updateFields,
      $push: {
        statusHistory: {
          status: nextStatus,
          changedBy: new mongoose.Types.ObjectId(actorId),
          role: actorRole,
          note: trimmedNote,
          changedAt: new Date(),
        },
      },
    },
    { new: true }
  ).populate("user", "name email");

  if (!updated) {
    return {
      success: false,
      error: "Order status changed concurrently. Please refresh and try again.",
      statusCode: 409,
    };
  }

  // Side effects: stock restoration & revenue ledger
  if (
    nextStatus === "CANCELLED" ||
    nextStatus === "REJECTED" ||
    nextStatus === "RETURNED"
  ) {
    await restoreOrderStock(updated);
  }

  if (nextStatus === "DELIVERED") {
    await RevenueEntry.create({
      order: updated._id,
      type: "SALE",
      amount: updated.total,
    });
  } else if (nextStatus === "RETURNED") {
    await RevenueEntry.create({
      order: updated._id,
      type: "REFUND",
      amount: -updated.total,
    });
  }

  return {
    success: true,
    order: serializeOrder(
      updated.toObject() as unknown as Record<string, unknown>
    ),
  };
}
