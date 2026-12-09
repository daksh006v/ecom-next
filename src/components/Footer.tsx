import Link from "next/link";

export default function Footer() {
  const storeName = process.env.NEXT_PUBLIC_STORE_NAME || "NovaMart";
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <h3 className="text-base font-bold text-slate-900">{storeName}</h3>
          <p className="mt-2 text-sm text-slate-500">
            Full-stack Next.js e-commerce storefront with Cash on Delivery
            checkout, order tracking, verified reviews, and admin management.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-900">Shop</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/products" className="hover:text-sky-600">
                All Products
              </Link>
            </li>
            <li>
              <Link href="/categories" className="hover:text-sky-600">
                Categories
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-sky-600">
                Shopping Cart
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="hover:text-sky-600">
                Wishlist
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-900">Account</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/orders" className="hover:text-sky-600">
                My Orders
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-sky-600">
                Sign In
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-sky-600">
                Create Account
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-900">Company</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/about" className="hover:text-sky-600">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-sky-600">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-sky-600">
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-100 py-4 text-center text-xs text-slate-400">
        &copy; {new Date().getFullYear()} {storeName}. Built with Next.js App
        Router &amp; MongoDB.
      </div>
    </footer>
  );
}
