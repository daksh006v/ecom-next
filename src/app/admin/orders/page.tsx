import Link from "next/link";
import { getAdminOrders } from "@/lib/services/order.service";
import { ORDER_STATUS_META } from "@/lib/order-status";

export const dynamic = "force-dynamic";

const STATUS_TABS = [
  { label: "Pending", value: "PENDING" },
  { label: "All", value: "ALL" },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Shipped", value: "SHIPPED" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Cancelled", value: "CANCELLED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Return Requested", value: "RETURN_REQUESTED" },
  { label: "Returned", value: "RETURNED" },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  const params = await searchParams;
  const status = params.status || "PENDING";
  const search = params.search || "";
  const page = Math.max(1, Number(params.page) || 1);

  const data = await getAdminOrders({ status, search, page, limit: 15 });

  const buildHref = (nextStatus: string, nextPage = 1) => {
    const sp = new URLSearchParams();
    sp.set("status", nextStatus);
    if (search) sp.set("search", search);
    sp.set("page", String(nextPage));
    return `/admin/orders?${sp.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Orders</h1>

        <form action="/admin/orders" method="GET" className="flex gap-2">
          <input type="hidden" name="status" value={status} />
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Order # or customer email..."
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Search
          </button>
        </form>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <Link
            key={tab.value}
            href={buildHref(tab.value, 1)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              status === tab.value
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-slate-400"
                  >
                    No orders match this filter.
                  </td>
                </tr>
              ) : (
                data.orders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status];
                  const itemsCount = order.items.reduce(
                    (s, i) => s + i.quantity,
                    0
                  );
                  return (
                    <tr key={order.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800">
                          {order.userName || "Customer"}
                        </p>
                        <p className="text-xs text-slate-400">
                          {order.userEmail}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{itemsCount}</td>
                      <td className="px-4 py-3 font-bold text-slate-900">
                        ${order.total.toFixed(2)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.colorClass}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          {page > 1 && (
            <Link
              href={buildHref(status, page - 1)}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium"
            >
              Previous
            </Link>
          )}
          <span className="text-sm text-slate-600">
            Page {data.page} of {data.totalPages}
          </span>
          {page < data.totalPages && (
            <Link
              href={buildHref(status, page + 1)}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
