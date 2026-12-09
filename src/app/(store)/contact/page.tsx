export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">Contact Us</h1>
        <p className="mt-3 text-sm text-slate-600">
          Have questions about an order or product? Reach out to our support
          team.
        </p>
        <div className="mt-6 space-y-2 text-sm text-slate-700">
          <p>
            <span className="font-semibold">Email:</span> support@novamart.com
          </p>
          <p>
            <span className="font-semibold">Hours:</span> Mon–Sat, 9:00 AM –
            6:00 PM
          </p>
        </div>
      </div>
    </div>
  );
}
