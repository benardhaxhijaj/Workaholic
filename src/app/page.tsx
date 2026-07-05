import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-900">Workaholic</h1>
        <p className="mt-3 text-slate-600 max-w-2xl leading-7">
          Construction progress draws, worker logs, and invoicing integrity for
          field teams and managers.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Link
            href="/workers/log"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-5 text-left shadow-sm transition hover:border-slate-300"
          >
            <h2 className="text-xl font-semibold text-slate-900">
              Worker Log Entry
            </h2>
            <p className="mt-2 text-slate-600">
              Submit daily progress logs connected to project line items.
            </p>
          </Link>
          <Link
            href="/manager/invoices"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-5 text-left shadow-sm transition hover:border-slate-300"
          >
            <h2 className="text-xl font-semibold text-slate-900">
              Manager Invoicing
            </h2>
            <p className="mt-2 text-slate-600">
              Review logs, create invoice drafts, and protect billing against
              overdraw.
            </p>
          </Link>
        </div>
      </div>
    </main>
  );
}
