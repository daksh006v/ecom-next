"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  getAllowedTransitions,
  OrderStatus,
  StatusTransition,
} from "@/lib/order-status";
import { adminUpdateOrderStatusAction } from "@/actions/order.actions";

export default function AdminOrderActions({
  orderId,
  currentStatus,
  deliveredAt,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  deliveredAt: string | null;
}) {
  const router = useRouter();
  const [pendingTransition, setPendingTransition] =
    useState<StatusTransition | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const allowed = getAllowedTransitions(currentStatus, "ADMIN", deliveredAt);

  if (allowed.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
        This order is in a terminal status ({currentStatus}). No further status
        changes are allowed.
      </div>
    );
  }

  const executeTransition = (transition: StatusTransition, reasonText: string) => {
    setError(null);
    startTransition(async () => {
      const res = await adminUpdateOrderStatusAction(
        orderId,
        transition.to,
        reasonText
      );
      if (!res.success) {
        setError(res.message);
      } else {
        setPendingTransition(null);
        setNote("");
        router.refresh();
      }
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <h3 className="text-base font-bold text-slate-900">
        Update Order Status
      </h3>

      {error && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-3">
        {allowed.map((t) => (
          <button
            key={t.to}
            type="button"
            disabled={isPending}
            onClick={() => {
              if (t.requiresReason || t.to === "RETURNED") {
                setPendingTransition(t);
                setError(null);
              } else {
                executeTransition(t, "");
              }
            }}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition disabled:opacity-60 ${
              t.to === "REJECTED" ||
              t.to === "CANCELLED" ||
              t.to === "RETURN_REJECTED"
                ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                : "bg-indigo-600 text-white hover:bg-indigo-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {pendingTransition && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            executeTransition(pendingTransition, note);
          }}
          className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          <p className="text-sm font-semibold text-slate-900">
            Confirm: {pendingTransition.label}
          </p>
          <div>
            <label
              htmlFor="admin-order-note"
              className="block text-xs font-medium text-slate-700"
            >
              {pendingTransition.requiresReason
                ? "Reason (required)"
                : "Optional note"}
            </label>
            <textarea
              id="admin-order-note"
              rows={2}
              required={pendingTransition.requiresReason}
              minLength={pendingTransition.requiresReason ? 3 : 0}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Enter reason or note..."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {isPending ? "Updating..." : "Confirm"}
            </button>
            <button
              type="button"
              onClick={() => {
                setPendingTransition(null);
                setNote("");
              }}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
