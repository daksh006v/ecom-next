import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { ORDER_STATUS_META } from "@/lib/order-status";
import UserOrderActions from "@/components/orders/UserOrderActions";

export const dynamic = "force-dynamic";

export default async function OrderDetailsPage({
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

  const meta = ORDER_STATUS_META[order.status];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/orders"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" /> Back to My Orders
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-slate-500">
            Placed on {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>

        <span
          className={`rounded-full border px-3.5 py-1 text-sm font-semibold ${meta.colorClass}`}
        >
          {meta.label}
        </span>
      </div>

      <UserOrderActions
        orderId={order.id}
        currentStatus={order.status}
        deliveredAt={order.deliveredAt}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Items */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">Items</h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {order.items.map((item, idx) => (
              <li
                key={`${item.productId}-${idx}`}
                className="flex items-center justify-between gap-4 py-3 text-sm"
              >
                <div>
                  <Link
                    href={`/products/${item.productId}`}
                    className="font-semibold text-slate-900 hover:text-sky-600"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {item.variant} &times; {item.quantity} (${item.price.toFixed(2)}{" "}
                    each)
                  </p>
                </div>
                <span className="font-bold text-slate-900">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>
                {order.shippingFee === 0
                  ? "Free"
                  : `$${order.shippingFee.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900">
              <span>Total ({order.paymentMethod})</span>
              <span>${order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Shipping + Timeline */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm">
            <h2 className="text-base font-bold text-slate-900">
              Shipping Address
            </h2>
            <div className="mt-3 space-y-1 text-slate-600">
              <p className="font-semibold text-slate-900">
                {order.shippingAddress.fullName}
              </p>
              <p>{order.shippingAddress.phone}</p>
              <p>{order.shippingAddress.addressLine}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                {order.shippingAddress.pincode}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-900">
              Status Timeline
            </h2>
            <ol className="mt-4 space-y-4">
              {order.statusHistory.map((entry, idx) => (
                <li key={idx} className="flex gap-3 text-sm">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                  <div>
                    <p className="font-semibold text-slate-900">
                      {ORDER_STATUS_META[entry.status]?.label || entry.status}
                    </p>
                    {entry.note && (
                      <p className="text-xs text-slate-600">{entry.note}</p>
                    )}
                    <p className="text-xs text-slate-400">
                      {new Date(entry.changedAt).toLocaleString()} ({entry.role})
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
