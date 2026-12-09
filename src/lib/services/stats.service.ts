import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { User } from "@/models/User";
import { RevenueEntry } from "@/models/RevenueEntry";
import { getRevenueDateRanges } from "@/lib/date-ranges";
import { serializeOrder } from "@/lib/services/order.service";
import { serializeProduct } from "@/lib/services/product.service";

async function sumRevenueInRange(start: Date, end: Date): Promise<number> {
  const result = await RevenueEntry.aggregate([
    {
      $match: {
        createdAt: { $gte: start, $lt: end },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: "$amount" },
      },
    },
  ]);
  return Number((result[0]?.total ?? 0).toFixed(2));
}

export async function getAdminDashboardStats() {
  await connectToDatabase();
  const ranges = getRevenueDateRanges();

  const [
    orderStatusCounts,
    todayRevenue,
    yesterdayRevenue,
    thisWeekRevenue,
    lastWeekRevenue,
    thisMonthRevenue,
    totalRevenueAgg,
    recentOrdersDocs,
    lowStockDocs,
    totalProducts,
    totalCustomers,
    last7DaysAgg,
  ] = await Promise.all([
    Order.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),
    sumRevenueInRange(ranges.today.start, ranges.today.end),
    sumRevenueInRange(ranges.yesterday.start, ranges.yesterday.end),
    sumRevenueInRange(ranges.thisWeek.start, ranges.thisWeek.end),
    sumRevenueInRange(ranges.lastWeek.start, ranges.lastWeek.end),
    sumRevenueInRange(ranges.thisMonth.start, ranges.thisMonth.end),
    RevenueEntry.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(8)
      .lean(),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
    RevenueEntry.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
          },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          amount: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const countsMap: Record<string, number> = {};
  let totalOrders = 0;
  for (const row of orderStatusCounts) {
    countsMap[String(row._id)] = Number(row.count);
    totalOrders += Number(row.count);
  }

  return {
    orders: {
      total: totalOrders,
      pending: countsMap["PENDING"] ?? 0,
      inProgress: (countsMap["CONFIRMED"] ?? 0) + (countsMap["SHIPPED"] ?? 0),
      delivered: countsMap["DELIVERED"] ?? 0,
      cancelledOrRejected:
        (countsMap["CANCELLED"] ?? 0) + (countsMap["REJECTED"] ?? 0),
      returnRequested: countsMap["RETURN_REQUESTED"] ?? 0,
    },
    revenue: {
      today: todayRevenue,
      yesterday: yesterdayRevenue,
      thisWeek: thisWeekRevenue,
      lastWeek: lastWeekRevenue,
      thisMonth: thisMonthRevenue,
      total: Number((totalRevenueAgg[0]?.total ?? 0).toFixed(2)),
    },
    recentOrders: recentOrdersDocs.map((d) =>
      serializeOrder(d as unknown as Record<string, unknown>)
    ),
    lowStockProducts: lowStockDocs.map((p) =>
      serializeProduct(p as unknown as Record<string, unknown>)
    ),
    totalProducts,
    totalCustomers,
    last7DaysRevenue: last7DaysAgg.map((d) => ({
      date: String(d._id),
      amount: Number(Number(d.amount).toFixed(2)),
    })),
  };
}
