import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";
import { getUserOrders } from "@/lib/services/order.service";
import { ORDER_STATUS_META } from "@/lib/order-status";

export const dynamic = "force-dynamic";

const TABS = [
  { label: "All", value: "ALL" },
  { label: "Active", value: "ACTIVE" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Cancelled", value: "CANCELLED" },
  { label: "Returns", value: "RETURNS" },
];

export default async function MyOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await requireUser("/orders");
  const params = await searchParams;
  const activeTab = params.status || "ALL";
  const orders = await getUserOrders(user.id, activeTab);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <Link
            key={tab.value}
            href={tab.value === "ALL" ? "/orders" : `/orders?status=${tab.value}`}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              activeTab === tab.value
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-800">
            No orders found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            When you place an order, it will appear here.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            const itemCount = order.items.reduce(
              (sum, item) => sum + item.quantity,
              0
            );
            return (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-bold text-slate-900 hover:text-sky-600"
                    >
                      {order.orderNumber}
                    </Link>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.colorClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Placed on{" "}
                    {new Date(order.createdAt).toLocaleDateString()} &middot;{" "}
                    {itemCount} {itemCount === 1 ? "item" : "items"}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-lg font-bold text-slate-900">
                    ${order.total.toFixed(2)}
                  </span>
                  <Link
                    href={`/orders/${order.id}`}
                    className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
