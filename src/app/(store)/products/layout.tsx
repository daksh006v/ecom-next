import React, { Suspense } from "react";
import { getFilterOptions } from "@/lib/services/product.service";
import ProductSidebar from "@/components/store/ProductSidebar";
import { StoreContainer } from "@/components/ui/StoreContainer";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { categories, subCategories, brands } = await getFilterOptions();

  return (
    <StoreContainer>
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
        <Suspense
          fallback={
            <div className="h-96 w-full shrink-0 animate-pulse rounded-2xl bg-slate-200 lg:w-64" />
          }
        >
          <ProductSidebar
            categories={categories}
            subCategories={subCategories}
            brands={brands}
          />
        </Suspense>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </StoreContainer>
  );
}
