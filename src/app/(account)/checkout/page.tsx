import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";
import { getUserCart } from "@/lib/services/cart.service";
import { calculateShippingFee } from "@/lib/services/order.service";
import CheckoutForm from "@/components/orders/CheckoutForm";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const items = await getUserCart(user.id);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Add items to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-600"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const subtotal = Number(
    items.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2)
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = Number((subtotal + shippingFee).toFixed(2));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
      <CheckoutForm
        items={items}
        subtotal={subtotal}
        shippingFee={shippingFee}
        total={total}
        defaultName={user.name}
      />
    </div>
  );
}
