"use client";

import React, { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { loginAction, loginWithGoogleAction, ActionResult } from "@/actions/auth.actions";

export default function LoginForm({
  callbackUrl = "/",
  googleEnabled = false,
}: {
  callbackUrl?: string;
  googleEnabled?: boolean;
}) {
  const router = useRouter();
  const { update } = useSession();
  const [email, setEmail] = useState("");
  const [state, formAction, isPending] = useActionState<
    ActionResult | null,
    FormData
  >(loginAction, null);

  useEffect(() => {
    if (state?.success) {
      update().then(() => {
        router.push(callbackUrl);
        router.refresh();
      });
    }
  }, [state?.success, callbackUrl, router, update]);

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Sign in</h1>
      <p className="mt-1 text-sm text-slate-500">
        Welcome back! Enter your credentials to continue.
      </p>

      {state?.message && !state.success && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {state.message}
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-slate-700"
          >
            Email address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-describedby={
              state?.fieldErrors?.email ? "login-email-error" : undefined
            }
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          />
          {state?.fieldErrors?.email && (
            <p
              id="login-email-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {state.fieldErrors.email[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-sm font-medium text-slate-700"
          >
            Password
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            aria-describedby={
              state?.fieldErrors?.password ? "login-password-error" : undefined
            }
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          />
          {state?.fieldErrors?.password && (
            <p
              id="login-password-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {state.fieldErrors.password[0]}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Signing in..." : "Sign in"}
        </button>
      </form>

      {googleEnabled && (
        <div className="mt-4">
          <div className="relative my-4 flex items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="mx-3 text-xs uppercase text-slate-400">or</span>
            <div className="flex-grow border-t border-slate-200" />
          </div>
          <form action={() => loginWithGoogleAction(callbackUrl)}>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Continue with Google
            </button>
          </form>
        </div>
      )}

      <div className="mt-6 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
        <p className="font-semibold text-slate-700">Demo Accounts:</p>
        <p>Customer: user@novamart.com / User@123</p>
        <p>Admin: admin@novamart.com / Admin@123</p>
      </div>

      <p className="mt-6 text-center text-sm text-slate-600">
        Don&apos;t have an account?{" "}
        <Link
          href={`/register${
            callbackUrl !== "/"
              ? `?callbackUrl=${encodeURIComponent(callbackUrl)}`
              : ""
          }`}
          className="font-semibold text-sky-600 hover:underline"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
