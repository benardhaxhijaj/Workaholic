import Link from "next/link";
import {
  calculateRemainingBalance,
  createInvoiceDraftFromLogs,
  getUnbilledLogsByOffer,
  getProjectOffers,
} from "@/app/api/billing/actions";

export const dynamic = "force-dynamic";

const projectId = "project-demo";
const managerId = "manager-demo";
const offerId = "offer-demo";

export default async function ManagerInvoicePage() {
  const offers = await getProjectOffers(projectId);
  const selectedOfferId = offers[0]?.id ?? offerId;
  const balance = selectedOfferId
    ? await calculateRemainingBalance(selectedOfferId)
    : null;
  const unbilledLogs = selectedOfferId
    ? await getUnbilledLogsByOffer(projectId, selectedOfferId)
    : [];

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-10">
      <div className="mx-auto max-w-6xl rounded-3xl bg-white p-8 shadow-sm">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">
              Manager Invoicing Dashboard
            </h1>
            <p className="mt-2 text-slate-600">
              Review unbilled logs and create a progress draw invoice draft.
            </p>
          </div>
          <Link
            href="/"
            className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Home
          </Link>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
          <section className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-xl font-semibold text-slate-900">
              Offer Balance
            </h2>
            {balance ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-3xl bg-white p-4 shadow-sm">
                  <p className="text-sm text-slate-500">
                    Offer Total + Change Orders
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">
                    ${balance.effectiveOfferTotal.toFixed(2)}
                  </p>
                </div>
                <div className="rounded-3xl bg-white p-4 shadow-sm">
                  <p className="text-sm text-slate-500">Already Billed</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">
                    ${balance.offerTotalBilled.toFixed(2)}
                  </p>
                </div>
                <div className="rounded-3xl bg-white p-4 shadow-sm">
                  <p className="text-sm text-slate-500">Remaining Balance</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">
                    ${balance.remainingOfferBalance.toFixed(2)}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-slate-600">
                Select an offer to view balances.
              </p>
            )}
          </section>

          <section className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-xl font-semibold text-slate-900">
              Create Draft
            </h2>
            <form
              action={async (formData: FormData) => {
                "use server";
                const selectedLogIds = formData
                  .getAll("logIds")
                  .map((value) => value.toString());
                await createInvoiceDraftFromLogs({
                  projectId,
                  offerId: selectedOfferId,
                  managerId,
                  progressLogIds: selectedLogIds,
                  notes:
                    formData.get("notes")?.toString() ??
                    "Draft created from field logs",
                });
              }}
              className="mt-4 grid gap-4"
            >
              <label className="block">
                <span className="text-sm font-medium text-slate-700">
                  Invoice Notes
                </span>
                <textarea
                  name="notes"
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
                  rows={4}
                  defaultValue="Draft created from field logs."
                />
              </label>
              <button
                type="submit"
                className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
              >
                Create Draft from Logs
              </button>
            </form>
          </section>
        </div>

        <section className="mt-8 rounded-3xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="text-xl font-semibold text-slate-900">
            Unbilled Progress Logs
          </h2>
          <div className="mt-4 space-y-4">
            {unbilledLogs.length === 0 ? (
              <p className="text-slate-600">
                No unbilled logs available for this offer.
              </p>
            ) : (
              <form className="space-y-4">
                {unbilledLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <label className="flex items-start gap-3">
                      <input
                        name="logIds"
                        type="checkbox"
                        value={log.id}
                        className="mt-2 h-5 w-5 rounded border-slate-300 text-slate-900"
                      />
                      <div>
                        <p className="font-semibold text-slate-900">
                          {log.offerLineItem.description}
                        </p>
                        <p className="mt-1 text-slate-600">
                          {new Date(log.workDate).toLocaleDateString()} •{" "}
                          {log.quantity.toString()} units • $
                          {log.verifiedAmount.toFixed(2)}
                        </p>
                        <p className="mt-2 text-slate-500">{log.description}</p>
                      </div>
                    </label>
                  </div>
                ))}
              </form>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
