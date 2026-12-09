import Link from "next/link";
import { Package, Heart, User, ShoppingBag } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser("/orders");

  const links = [
    { label: "My Orders", href: "/orders", icon: Package },
    { label: "Wishlist", href: "/wishlist", icon: Heart },
    { label: "Checkout", href: "/checkout", icon: ShoppingBag },
    { label: "Profile", href: "/account", icon: User },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
      <aside className="w-full shrink-0 rounded-2xl border border-slate-200 bg-white p-5 lg:w-64">
        <div className="border-b border-slate-100 pb-4">
          <p className="text-sm font-bold text-slate-900">{user.name}</p>
          <p className="truncate text-xs text-slate-500">{user.email}</p>
        </div>

        <nav className="mt-4 flex flex-col gap-1" aria-label="Account">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <Icon className="h-4 w-4 text-sky-600" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
