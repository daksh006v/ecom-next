export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">About NovaMart</h1>
        <p className="mt-4 text-slate-600 leading-relaxed">
          NovaMart is a full-stack e-commerce platform built with Next.js App
          Router, MongoDB, Mongoose, Auth.js, Zustand, and Tailwind CSS. We
          offer curated everyday products with transparent Cash on Delivery
          checkout, real-time order tracking, and verified customer reviews.
        </p>
      </div>
    </div>
  );
}
