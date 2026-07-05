import {
  createProgressLog,
  getProjectOffers,
  getOfferLineItems,
} from "@/app/api/billing/actions";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function WorkerLogPage() {
  const projectId = "project-demo";
  const offers = await getProjectOffers(projectId);
  const lineItems = await getOfferLineItems(projectId);

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-10">
      <div className="mx-auto max-w-5xl rounded-3xl bg-white p-8 shadow-sm">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">
              Worker Progress Log
            </h1>
            <p className="mt-2 text-slate-600">
              Submit daily work entries and keep the invoice pipeline aligned to
              the offer.
            </p>
          </div>
          <Link
            href="/"
            className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Home
          </Link>
        </div>

        <section className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-xl font-semibold text-slate-900">
              Available Offer Line Items
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {lineItems.map(
                (item: {
                  id: string;
                  offer: { title: string };
                  description: string;
                  quantity: { toString: () => string };
                  unitPrice: { toString: () => string };
                }) => (
                  <div
                    key={item.id}
                    className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <p className="text-sm uppercase text-slate-500">
                      {item.offer.title}
                    </p>
                    <p className="mt-2 font-semibold text-slate-900">
                      {item.description}
                    </p>
                    <p className="mt-1 text-slate-600">
                      Qty: {item.quantity.toString()} @ $
                      {item.unitPrice.toString()}
                    </p>
                  </div>
                ),
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-xl font-semibold text-slate-900">
              New Progress Log
            </h2>
            <form
              action={async (formData: FormData) => {
                "use server";
                const offerLineItemId =
                  formData.get("offerLineItemId")?.toString() ?? "";
                const workDate = formData.get("workDate")?.toString() ?? "";
                const quantity = Number(formData.get("quantity") ?? 0);
                const description =
                  formData.get("description")?.toString() ?? "";
                await createProgressLog({
                  projectId,
                  userId: "worker-demo",
                  offerLineItemId,
                  workDate,
                  quantity,
                  description,
                });
              }}
              className="grid gap-4"
            >
              <label className="block">
                <span className="text-sm font-medium text-slate-700">
                  Offer Line Item
                </span>
                <select
                  name="offerLineItemId"
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900"
                >
                  {lineItems.map(
                    (item: {
                      id: string;
                      offer: { title: string };
                      description: string;
                    }) => (
                      <option key={item.id} value={item.id}>
                        {item.description} — {item.offer.title}
                      </option>
                    ),
                  )}
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">
                  Work Date
                </span>
                <input
                  name="workDate"
                  type="date"
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
                  required
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">
                  Quantity
                </span>
                <input
                  name="quantity"
                  type="number"
                  step="0.01"
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
                  required
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">
                  Description
                </span>
                <textarea
                  name="description"
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
                  rows={4}
                  required
                />
              </label>
              <button
                type="submit"
                className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
              >
                Submit Log
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
