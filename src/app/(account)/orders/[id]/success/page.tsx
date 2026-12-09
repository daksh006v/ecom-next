import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import ClearCartOnMount from "@/components/orders/ClearCartOnMount";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser("/orders");
  const { id } = await params;

  const { order } = await getOrderById(id, user.id, user.role);
  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <ClearCartOnMount />

      <div className="text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Order Placed Successfully!
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Order Number:{" "}
          <span className="font-semibold text-slate-900">
            {order.orderNumber}
          </span>{" "}
          &middot; Status: <span className="font-semibold">Pending</span>
        </p>
      </div>

      <div className="mt-8 space-y-4 border-t border-slate-100 pt-6 text-sm">
        <div>
          <h2 className="font-semibold text-slate-900">Shipping Address</h2>
          <p className="mt-1 text-slate-600">
            {order.shippingAddress.fullName}, {order.shippingAddress.addressLine},{" "}
            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
            {order.shippingAddress.pincode}
          </p>
        </div>

        <div>
          <h2 className="font-semibold text-slate-900">Order Items</h2>
          <ul className="mt-2 divide-y divide-slate-100">
            {order.items.map((item, idx) => (
              <li key={idx} className="flex justify-between py-2">
                <span className="text-slate-700">
                  {item.name} ({item.variant}) &times; {item.quantity}
                </span>
                <span className="font-semibold text-slate-900">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-slate-900">
          <span>Total (Cash on Delivery)</span>
          <span>${order.total.toFixed(2)}</span>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href={`/orders/${order.id}`}
          className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
