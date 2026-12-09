"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  getAllowedTransitions,
  OrderStatus,
} from "@/lib/order-status";
import { userUpdateOrderStatusAction } from "@/actions/order.actions";

export default function UserOrderActions({
  orderId,
  currentStatus,
  deliveredAt,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  deliveredAt: string | null;
}) {
  const router = useRouter();
  const [selectedTransition, setSelectedTransition] =
    useState<OrderStatus | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const allowed = getAllowedTransitions(currentStatus, "USER", deliveredAt);

  if (allowed.length === 0) return null;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTransition) return;
    setError(null);

    startTransition(async () => {
      const res = await userUpdateOrderStatusAction(
        orderId,
        selectedTransition,
        reason
      );
      if (!res.success) {
        setError(res.message);
      } else {
        setSelectedTransition(null);
        setReason("");
        router.refresh();
      }
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <h3 className="text-base font-bold text-slate-900">Order Actions</h3>
      <div className="mt-3 flex flex-wrap gap-3">
        {allowed.map((t) => (
          <button
            key={t.to}
            type="button"
            onClick={() => {
              setSelectedTransition(t.to);
              setError(null);
            }}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              t.to === "CANCELLED"
                ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                : "border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {selectedTransition && (
        <form
          onSubmit={handleConfirm}
          className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          <p className="text-sm font-semibold text-slate-900">
            Confirm{" "}
            {selectedTransition === "CANCELLED"
              ? "Order Cancellation"
              : "Return Request"}
          </p>
          {error && (
            <p role="alert" className="text-xs text-rose-600">
              {error}
            </p>
          )}
          <div>
            <label
              htmlFor="order-action-reason"
              className="block text-xs font-medium text-slate-700"
            >
              Reason (required)
            </label>
            <textarea
              id="order-action-reason"
              rows={2}
              required
              minLength={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Please tell us why..."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {isPending ? "Submitting..." : "Confirm"}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedTransition(null);
                setReason("");
              }}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Close
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
