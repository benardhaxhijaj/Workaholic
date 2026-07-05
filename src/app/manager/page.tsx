import Link from "next/link";

export default function ManagerHomePage() {
  return (
    <main className="min-h-screen bg-slate-100 px-6 py-10">
      <div className="mx-auto max-w-5xl rounded-3xl bg-white p-8 shadow-sm">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-slate-900">
            Manager Workspace
          </h1>
          <p className="mt-2 text-slate-600">
            The hub for progress draw review, chat, and weekly reminders.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Link
            href="/manager/invoices"
            className="rounded-3xl border border-slate-200 bg-slate-50 p-6 text-center shadow-sm transition hover:border-slate-300"
          >
            <h2 className="text-xl font-semibold text-slate-900">Invoices</h2>
            <p className="mt-3 text-slate-600">
              Draft, review, and send progress draw invoices.
            </p>
          </Link>
          <Link
            href="/manager/chat"
            className="rounded-3xl border border-slate-200 bg-slate-50 p-6 text-center shadow-sm transition hover:border-slate-300"
          >
            <h2 className="text-xl font-semibold text-slate-900">Chat</h2>
            <p className="mt-3 text-slate-600">
              Threaded project chat with invoice references.
            </p>
          </Link>
          <Link
            href="/manager/reminders"
            className="rounded-3xl border border-slate-200 bg-slate-50 p-6 text-center shadow-sm transition hover:border-slate-300"
          >
            <h2 className="text-xl font-semibold text-slate-900">Reminders</h2>
            <p className="mt-3 text-slate-600">
              Schedule weekly follow-ups for progress billing.
            </p>
          </Link>
        </div>
      </div>
    </main>
  );
}
