export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">
          Terms &amp; Conditions
        </h1>
        <div className="mt-4 space-y-4 text-sm text-slate-600 leading-relaxed">
          <p>
            All orders placed on NovaMart use Cash on Delivery (COD). Orders may
            be cancelled while in Pending or Confirmed status before shipping.
          </p>
          <p>
            Delivered orders are eligible for a return request within 7 days of
            delivery, subject to admin review.
          </p>
        </div>
      </div>
    </div>
  );
}
