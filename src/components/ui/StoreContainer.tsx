"use client";

import React from "react";

export function StoreContainer({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 text-slate-900">
      {children}
    </div>
  );
}
