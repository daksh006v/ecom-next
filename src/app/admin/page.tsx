import Link from "next/link";
import { Suspense } from "react";
import {
  DollarSign,
  Package,
  Users,
  AlertTriangle,
  ShoppingBag,
} from "lucide-react";
import { getAdminDashboardStats } from "@/lib/services/stats.service";
import { ORDER_STATUS_META } from "@/lib/order-status";

export const dynamic = "force-dynamic";

async function DashboardContent() {
  const stats = await getAdminDashboardStats();

  const orderCards = [
    { label: "Total Orders", value: stats.orders.total, accent: "text-slate-900" },
    { label: "Pending", value: stats.orders.pending, accent: "text-amber-600" },
    { label: "In Progress", value: stats.orders.inProgress, accent: "text-blue-600" },
    { label: "Delivered", value: stats.orders.delivered, accent: "text-emerald-600" },
    { label: "Cancelled / Rejected", value: stats.orders.cancelledOrRejected, accent: "text-rose-600" },
    { label: "Return Requests", value: stats.orders.returnRequested, accent: "text-orange-600" },
  ];

  const revenueCards = [
    { label: "Today's Revenue", value: stats.revenue.today },
    { label: "Yesterday's Revenue", value: stats.revenue.yesterday },
    { label: "This Week", value: stats.revenue.thisWeek },
    { label: "Last Week", value: stats.revenue.lastWeek },
    { label: "This Month", value: stats.revenue.thisMonth },
    { label: "All-Time Net", value: stats.revenue.total },
  ];

  const maxDayAmount = Math.max(
    1,
    ...stats.last7DaysRevenue.map((d) => Math.abs(d.amount))
  );

  return (
    <div className="space-y-8">
      {/* Order Stats */}
      <section>
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Order Statistics
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {orderCards.map((c) => (
            <div
              key={c.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <p className="text-xs font-medium text-slate-500">{c.label}</p>
              <p className={`mt-2 text-2xl font-extrabold ${c.accent}`}>
                {c.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Revenue Ledger Cards */}
      <section>
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-500">
          <DollarSign className="h-4 w-4 text-emerald-600" />
          Revenue Ledger (COD Delivered minus Refunds)
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {revenueCards.map((c) => (
            <div
              key={c.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <p className="text-xs font-medium text-slate-500">{c.label}</p>
              <p
                className={`mt-2 text-xl font-extrabold ${
                  c.value < 0 ? "text-rose-600" : "text-emerald-700"
                }`}
              >
                ${c.value.toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Totals & 7-day Revenue Chart */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Active Products
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {stats.totalProducts}
              </p>
            </div>
            <Package className="h-8 w-8 text-indigo-500" />
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Registered Customers
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {stats.totalCustomers}
              </p>
            </div>
            <Users className="h-8 w-8 text-sky-500" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-900">
            Last 7 Days Revenue Activity
          </h3>
          {stats.last7DaysRevenue.length === 0 ? (
            <p className="mt-8 text-center text-sm text-slate-400">
              No revenue entries recorded in the last 7 days yet.
            </p>
          ) : (
            <div className="mt-4 flex h-40 items-end gap-3">
              {stats.last7DaysRevenue.map((day) => {
                const heightPct = Math.max(
                  8,
                  Math.round((Math.abs(day.amount) / maxDayAmount) * 100)
                );
                return (
                  <div
                    key={day.date}
                    className="flex flex-1 flex-col items-center gap-1"
                  >
                    <span className="text-[11px] font-semibold text-slate-600">
                      ${day.amount.toFixed(0)}
                    </span>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[40px] rounded-t-lg ${
                        day.amount >= 0 ? "bg-indigo-500" : "bg-rose-400"
                      }`}
                    />
                    <span className="text-[10px] text-slate-400">
                      {day.date.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <ShoppingBag className="h-4 w-4 text-indigo-600" />
              Recent Orders
            </h3>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              View all orders
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                  <th className="py-2 pr-4">Order</th>
                  <th className="py-2 pr-4">Customer</th>
                  <th className="py-2 pr-4">Total</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentOrders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status];
                  return (
                    <tr key={order.id}>
                      <td className="py-2.5 pr-4 font-semibold">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="text-indigo-600 hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-4 text-slate-600">
                        {order.userName || order.userEmail || "Customer"}
                      </td>
                      <td className="py-2.5 pr-4 font-semibold text-slate-900">
                        ${order.total.toFixed(2)}
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${meta.colorClass}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Low Stock (&le; 5)
            </h3>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Manage
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-slate-100 text-sm">
            {stats.lowStockProducts.length === 0 ? (
              <li className="py-6 text-center text-xs text-slate-400">
                All products are well stocked.
              </li>
            ) : (
              stats.lowStockProducts.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <Link
                    href={`/admin/products/${p.id}/edit`}
                    className="truncate font-medium text-slate-800 hover:text-indigo-600"
                  >
                    {p.name}
                  </Link>
                  <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700">
                    {p.stock} left
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
      </div>

      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
        }
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}
