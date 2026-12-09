import { getRelatedProducts } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";

export default async function RelatedProducts({
  productId,
  category,
}: {
  productId: string;
  category: string;
}) {
  const related = await getRelatedProducts(productId, category, 4);
  if (related.length === 0) return null;

  return (
    <section className="mt-12 border-t border-slate-200 pt-10">
      <h2 className="text-xl font-bold text-slate-900">Related Products</h2>
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
