import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: `${process.env.NEXT_PUBLIC_STORE_NAME || "NovaMart"} — Modern E-Commerce`,
  description:
    "Full-stack Next.js e-commerce store with MongoDB, Auth.js, Zustand, and Admin Dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-slate-50 font-sans text-slate-900">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
