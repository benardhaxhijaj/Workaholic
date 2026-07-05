import Link from "next/link";
import {
  closeReminder,
  getOpenReminders,
  scheduleWeeklyReminder,
} from "@/app/api/reminders/actions";

export const dynamic = "force-dynamic";

const projectId = "project-demo";

export default async function ManagerRemindersPage() {
  const reminders = await getOpenReminders(projectId);

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-10">
      <div className="mx-auto max-w-5xl rounded-3xl bg-white p-8 shadow-sm">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">
              Weekly Reminders
            </h1>
            <p className="mt-2 text-slate-600">
              Keep progress draw deadlines visible for the project team.
            </p>
          </div>
          <Link
            href="/manager"
            className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Back
          </Link>
        </div>

        <form
          action={async (formData: FormData) => {
            "use server";
            const invoiceId =
              formData.get("invoiceId")?.toString() ?? undefined;
            await scheduleWeeklyReminder(
              projectId,
              invoiceId ?? "",
              formData.get("dueDate")?.toString() ?? new Date().toISOString(),
            );
          }}
          className="rounded-3xl border border-slate-200 bg-slate-50 p-6"
        >
          <h2 className="text-xl font-semibold text-slate-900">
            Create Reminder
          </h2>
          <div className="mt-4 grid gap-4">
            <label className="block">
              <span className="text-sm text-slate-700">Invoice ID</span>
              <input
                name="invoiceId"
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
                placeholder="Optional invoice reference"
              />
            </label>
            <label className="block">
              <span className="text-sm text-slate-700">Due Date</span>
              <input
                name="dueDate"
                type="date"
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
                required
              />
            </label>
            <button
              type="submit"
              className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
            >
              Schedule Reminder
            </button>
          </div>
        </form>

        <section className="mt-8 space-y-4">
          {reminders.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-600">
              No open reminders yet.
            </div>
          ) : (
            reminders.map((reminder) => (
              <div
                key={reminder.id}
                className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      {reminder.title}
                    </h3>
                    <p className="mt-1 text-slate-600">
                      Due {new Date(reminder.dueDate).toLocaleDateString()}
                    </p>
                    {reminder.invoiceId ? (
                      <p className="mt-2 text-sm text-slate-500">
                        Invoice: {reminder.invoiceId}
                      </p>
                    ) : null}
                  </div>
                  <form
                    action={async (formData: FormData) => {
                      "use server";
                      await closeReminder(reminder.id);
                    }}
                  >
                    <button
                      type="submit"
                      className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
                    >
                      Close
                    </button>
                  </form>
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
