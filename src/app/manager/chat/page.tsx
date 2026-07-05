import Link from "next/link";
import {
  createChatThread,
  getChatThreads,
  postChatMessage,
} from "@/app/api/chat/actions";

export const dynamic = "force-dynamic";

const projectId = "project-demo";
const senderId = "manager-demo";

export default async function ManagerChatPage() {
  const threads = await getChatThreads(projectId);
  return (
    <main className="min-h-screen bg-slate-100 px-6 py-10">
      <div className="mx-auto max-w-5xl rounded-3xl bg-white p-8 shadow-sm">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">
              Project Chat
            </h1>
            <p className="mt-2 text-slate-600">
              Conversations referencing projects, invoices, and field updates.
            </p>
          </div>
          <Link
            href="/manager"
            className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Back
          </Link>
        </div>

        <section className="space-y-6">
          <form
            action={async (formData: FormData) => {
              "use server";
              const subject =
                formData.get("subject")?.toString() ?? "General update";
              const thread = await createChatThread(projectId, subject);
              await postChatMessage({
                threadId: thread.id,
                senderId,
                content: formData.get("content")?.toString() ?? "",
                referencedProjectId: projectId,
                referencedInvoiceId:
                  formData.get("referencedInvoiceId")?.toString() || undefined,
              });
            }}
            className="rounded-3xl border border-slate-200 bg-slate-50 p-6"
          >
            <h2 className="text-xl font-semibold text-slate-900">
              Start a Thread
            </h2>
            <div className="mt-4 grid gap-4">
              <label className="block">
                <span className="text-sm text-slate-700">Thread Subject</span>
                <input
                  name="subject"
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
                  required
                />
              </label>
              <label className="block">
                <span className="text-sm text-slate-700">
                  Invoice Reference
                </span>
                <input
                  name="referencedInvoiceId"
                  placeholder="Invoice ID"
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
                />
              </label>
              <label className="block">
                <span className="text-sm text-slate-700">Message</span>
                <textarea
                  name="content"
                  rows={4}
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
                  required
                />
              </label>
              <button
                type="submit"
                className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
              >
                Post Message
              </button>
            </div>
          </form>

          <section className="space-y-4">
            {threads.map((thread) => (
              <div
                key={thread.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h3 className="text-lg font-semibold text-slate-900">
                  {thread.subject}
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Created {new Date(thread.createdAt).toLocaleString()}
                </p>
                <div className="mt-4 space-y-3">
                  {thread.messages.map((message) => (
                    <div
                      key={message.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <p className="text-sm font-semibold text-slate-900">
                        {message.sender.name ?? message.sender.email}
                      </p>
                      <p className="mt-1 text-slate-600">{message.content}</p>
                      {message.referencedInvoiceId ? (
                        <p className="mt-2 text-xs text-slate-500">
                          Invoice: {message.referencedInvoiceId}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>
        </section>
      </div>
    </main>
  );
}
