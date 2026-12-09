"use client";

import React, { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Truck, Banknote } from "lucide-react";
import { checkoutSchema, CheckoutInput } from "@/lib/validations/checkout";
import { placeOrderAction } from "@/actions/order.actions";
import { CartItemPayload } from "@/lib/services/cart.service";

export default function CheckoutForm({
  items,
  subtotal,
  shippingFee,
  total,
  defaultName,
}: {
  items: CartItemPayload[];
  subtotal: number;
  shippingFee: number;
  total: number;
  defaultName: string;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: defaultName,
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  const onSubmit = (data: CheckoutInput) => {
    setServerError(null);
    startTransition(async () => {
      const result = await placeOrderAction(data);
      if (result && !result.success) {
        setServerError(result.message);
      }
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Shipping Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2"
        noValidate
      >
        <h2 className="text-xl font-bold text-slate-900">Shipping Address</h2>

        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {serverError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="fullName"
              className="block text-sm font-medium text-slate-700"
            >
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              {...register("fullName")}
              aria-describedby={errors.fullName ? "fullName-error" : undefined}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
            {errors.fullName && (
              <p
                id="fullName-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium text-slate-700"
            >
              Phone Number
            </label>
            <input
              id="phone"
              type="tel"
              {...register("phone")}
              aria-describedby={errors.phone ? "phone-error" : undefined}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
            {errors.phone && (
              <p
                id="phone-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="addressLine"
            className="block text-sm font-medium text-slate-700"
          >
            Address Line
          </label>
          <input
            id="addressLine"
            type="text"
            placeholder="Street, apartment, landmark"
            {...register("addressLine")}
            aria-describedby={
              errors.addressLine ? "addressLine-error" : undefined
            }
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
          {errors.addressLine && (
            <p
              id="addressLine-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.addressLine.message}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="city"
              className="block text-sm font-medium text-slate-700"
            >
              City
            </label>
            <input
              id="city"
              type="text"
              {...register("city")}
              aria-describedby={errors.city ? "city-error" : undefined}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
            {errors.city && (
              <p
                id="city-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.city.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="state"
              className="block text-sm font-medium text-slate-700"
            >
              State
            </label>
            <input
              id="state"
              type="text"
              {...register("state")}
              aria-describedby={errors.state ? "state-error" : undefined}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
            {errors.state && (
              <p
                id="state-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.state.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="pincode"
              className="block text-sm font-medium text-slate-700"
            >
              Pincode / ZIP
            </label>
            <input
              id="pincode"
              type="text"
              {...register("pincode")}
              aria-describedby={errors.pincode ? "pincode-error" : undefined}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
            {errors.pincode && (
              <p
                id="pincode-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.pincode.message}
              </p>
            )}
          </div>
        </div>

        {/* Payment Method */}
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-4">
          <div className="flex items-center gap-3">
            <Banknote className="h-5 w-5 text-sky-700" />
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Cash on Delivery (COD)
              </p>
              <p className="text-xs text-slate-600">
                Pay with cash when your order is delivered.
              </p>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Truck className="h-4 w-4" />
          {isPending ? "Placing Order..." : "Place Order (Cash on Delivery)"}
        </button>
      </form>

      {/* Order Summary */}
      <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
        <ul className="mt-4 divide-y divide-slate-100 text-sm">
          {items.map((item) => (
            <li
              key={`${item.productId}-${item.variant}`}
              className="flex justify-between gap-3 py-3"
            >
              <div>
                <p className="font-medium text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">
                  {item.variant} &times; {item.quantity}
                </p>
              </div>
              <span className="font-semibold text-slate-900">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Shipping</span>
            <span>
              {shippingFee === 0 ? "Free" : `$${shippingFee.toFixed(2)}`}
            </span>
          </div>
          <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
