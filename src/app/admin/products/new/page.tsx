import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProductForm from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default function AdminNewProductPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Products
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Add Product</h1>
      </div>

      <ProductForm />
    </div>
  );
}
