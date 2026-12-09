export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type ActorRole = "USER" | "ADMIN";

export interface StatusTransition {
  to: OrderStatus;
  allowedBy: ActorRole[];
  requiresReason: boolean;
  label: string;
}

export const ORDER_TRANSITIONS: Record<OrderStatus, StatusTransition[]> = {
  PENDING: [
    {
      to: "CONFIRMED",
      allowedBy: ["ADMIN"],
      requiresReason: false,
      label: "Confirm Order",
    },
    {
      to: "REJECTED",
      allowedBy: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
    },
    {
      to: "CANCELLED",
      allowedBy: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
    },
  ],
  CONFIRMED: [
    {
      to: "SHIPPED",
      allowedBy: ["ADMIN"],
      requiresReason: false,
      label: "Mark Shipped",
    },
    {
      to: "REJECTED",
      allowedBy: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
    },
    {
      to: "CANCELLED",
      allowedBy: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
    },
  ],
  SHIPPED: [
    {
      to: "DELIVERED",
      allowedBy: ["ADMIN"],
      requiresReason: false,
      label: "Mark Delivered",
    },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      allowedBy: ["USER"],
      requiresReason: true,
      label: "Request Return",
    },
  ],
  RETURN_REQUESTED: [
    {
      to: "RETURNED",
      allowedBy: ["ADMIN"],
      requiresReason: false,
      label: "Approve Return",
    },
    {
      to: "RETURN_REJECTED",
      allowedBy: ["ADMIN"],
      requiresReason: true,
      label: "Reject Return",
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const TERMINAL_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export const RETURN_WINDOW_DAYS = 7;

export function isWithinReturnWindow(deliveredAt?: Date | string | null): boolean {
  if (!deliveredAt) return false;
  const deliveredDate = new Date(deliveredAt);
  const diffMs = Date.now() - deliveredDate.getTime();
  const maxMs = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return diffMs >= 0 && diffMs <= maxMs;
}

export function getAllowedTransitions(
  currentStatus: OrderStatus,
  role: ActorRole,
  deliveredAt?: Date | string | null
): StatusTransition[] {
  const transitions = ORDER_TRANSITIONS[currentStatus] ?? [];
  return transitions.filter((t) => {
    if (!t.allowedBy.includes(role)) return false;
    if (t.to === "RETURN_REQUESTED" && !isWithinReturnWindow(deliveredAt)) {
      return false;
    }
    return true;
  });
}

export function canTransitionOrder(
  from: OrderStatus,
  to: OrderStatus,
  role: ActorRole,
  deliveredAt?: Date | string | null
): { allowed: boolean; reasonRequired: boolean; error?: string } {
  const transitions = ORDER_TRANSITIONS[from] ?? [];
  const match = transitions.find((t) => t.to === to);
  if (!match) {
    return {
      allowed: false,
      reasonRequired: false,
      error: `Transition from ${from} to ${to} is not allowed`,
    };
  }
  if (!match.allowedBy.includes(role)) {
    return {
      allowed: false,
      reasonRequired: false,
      error: `Role ${role} is not permitted to transition order from ${from} to ${to}`,
    };
  }
  if (to === "RETURN_REQUESTED" && !isWithinReturnWindow(deliveredAt)) {
    return {
      allowed: false,
      reasonRequired: false,
      error: `Return window of ${RETURN_WINDOW_DAYS} days has expired`,
    };
  }
  return { allowed: true, reasonRequired: match.requiresReason };
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; colorClass: string }
> = {
  PENDING: {
    label: "Pending",
    colorClass: "bg-amber-100 text-amber-800 border-amber-200",
  },
  CONFIRMED: {
    label: "Confirmed",
    colorClass: "bg-blue-100 text-blue-800 border-blue-200",
  },
  SHIPPED: {
    label: "Shipped",
    colorClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
  },
  DELIVERED: {
    label: "Delivered",
    colorClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  CANCELLED: {
    label: "Cancelled",
    colorClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
  REJECTED: {
    label: "Rejected",
    colorClass: "bg-rose-100 text-rose-800 border-rose-200",
  },
  RETURN_REQUESTED: {
    label: "Return Requested",
    colorClass: "bg-orange-100 text-orange-800 border-orange-200",
  },
  RETURNED: {
    label: "Returned",
    colorClass: "bg-purple-100 text-purple-800 border-purple-200",
  },
  RETURN_REJECTED: {
    label: "Return Rejected",
    colorClass: "bg-red-100 text-red-800 border-red-200",
  },
};
