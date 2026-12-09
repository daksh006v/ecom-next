"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productSchema, ProductFormValues } from "@/lib/validations/product";
import {
  createProductAction,
  updateProductAction,
} from "@/actions/product.actions";
import { SerializedProduct } from "@/lib/services/product.service";

export default function ProductForm({
  product,
}: {
  product?: SerializedProduct;
}) {
  const router = useRouter();
  const isEdit = Boolean(product);

  const [imagesText, setImagesText] = useState(
    product?.images.join("\n") ||
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop"
  );
  const [variantsText, setVariantsText] = useState(
    product?.variants.join(", ") || "Standard"
  );
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name || "",
      description: product?.description || "",
      price: product?.price ?? 29.99,
      stock: product?.stock ?? 20,
      category: product?.category || "",
      subCategory: product?.subCategory || "",
      brand: product?.brand || "",
      images: product?.images.length
        ? product.images
        : [
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop",
          ],
      variants: product?.variants.length ? product.variants : ["Standard"],
      isFeatured: product?.isFeatured ?? false,
      isActive: product?.isActive ?? true,
    },
  });

  const handleImagesChange = (val: string) => {
    setImagesText(val);
    const arr = val
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    setValue("images", arr, { shouldValidate: true });
  };

  const handleVariantsChange = (val: string) => {
    setVariantsText(val);
    const arr = val
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setValue("variants", arr, { shouldValidate: true });
  };

  const onSubmit = (data: ProductFormValues) => {
    setServerError(null);
    startTransition(async () => {
      const boundUpdate = product
        ? updateProductAction.bind(null, product.id)
        : null;
      const res = boundUpdate
        ? await boundUpdate(data)
        : await createProductAction(data);

      if (!res.success) {
        setServerError(res.message);
      } else {
        router.push("/admin/products");
        router.refresh();
      }
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-3xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
      noValidate
    >
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {serverError}
        </div>
      )}

      <div>
        <label
          htmlFor="prod-name"
          className="block text-sm font-medium text-slate-700"
        >
          Product Name
        </label>
        <input
          id="prod-name"
          type="text"
          {...register("name")}
          aria-describedby={errors.name ? "prod-name-error" : undefined}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        {errors.name && (
          <p id="prod-name-error" role="alert" className="mt-1 text-xs text-rose-600">
            {errors.name.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="prod-desc"
          className="block text-sm font-medium text-slate-700"
        >
          Description
        </label>
        <textarea
          id="prod-desc"
          rows={4}
          {...register("description")}
          aria-describedby={errors.description ? "prod-desc-error" : undefined}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        {errors.description && (
          <p id="prod-desc-error" role="alert" className="mt-1 text-xs text-rose-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="prod-price"
            className="block text-sm font-medium text-slate-700"
          >
            Price ($)
          </label>
          <input
            id="prod-price"
            type="number"
            step="0.01"
            {...register("price")}
            aria-describedby={errors.price ? "prod-price-error" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.price && (
            <p id="prod-price-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-stock"
            className="block text-sm font-medium text-slate-700"
          >
            Stock
          </label>
          <input
            id="prod-stock"
            type="number"
            {...register("stock")}
            aria-describedby={errors.stock ? "prod-stock-error" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.stock && (
            <p id="prod-stock-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.stock.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="prod-category"
            className="block text-sm font-medium text-slate-700"
          >
            Category
          </label>
          <input
            id="prod-category"
            type="text"
            {...register("category")}
            aria-describedby={errors.category ? "prod-category-error" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.category && (
            <p id="prod-category-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-subcat"
            className="block text-sm font-medium text-slate-700"
          >
            Subcategory
          </label>
          <input
            id="prod-subcat"
            type="text"
            {...register("subCategory")}
            aria-describedby={errors.subCategory ? "prod-subcat-error" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.subCategory && (
            <p id="prod-subcat-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.subCategory.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-brand"
            className="block text-sm font-medium text-slate-700"
          >
            Brand
          </label>
          <input
            id="prod-brand"
            type="text"
            {...register("brand")}
            aria-describedby={errors.brand ? "prod-brand-error" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.brand && (
            <p id="prod-brand-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.brand.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="prod-images"
          className="block text-sm font-medium text-slate-700"
        >
          Image URLs (one per line)
        </label>
        <textarea
          id="prod-images"
          rows={2}
          value={imagesText}
          onChange={(e) => handleImagesChange(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        {errors.images && (
          <p role="alert" className="mt-1 text-xs text-rose-600">
            {errors.images.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="prod-variants"
          className="block text-sm font-medium text-slate-700"
        >
          Variants (comma-separated)
        </label>
        <input
          id="prod-variants"
          type="text"
          value={variantsText}
          onChange={(e) => handleVariantsChange(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="flex items-center gap-6">
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" {...register("isFeatured")} />
          Featured Product
        </label>
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" {...register("isActive")} />
          Active (Visible in Storefront)
        </label>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {isPending
            ? "Saving..."
            : isEdit
            ? "Update Product"
            : "Create Product"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
