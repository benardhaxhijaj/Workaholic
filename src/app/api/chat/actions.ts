import { prisma } from "@/lib/prisma";

export async function createChatThread(projectId: string, subject: string) {
  return prisma.chatThread.create({
    data: { projectId, subject },
  });
}

export async function postChatMessage({
  threadId,
  senderId,
  content,
  referencedProjectId,
  referencedInvoiceId,
}: {
  threadId: string;
  senderId: string;
  content: string;
  referencedProjectId?: string;
  referencedInvoiceId?: string;
}) {
  return prisma.chatMessage.create({
    data: {
      threadId,
      senderId,
      content,
      referencedProjectId,
      referencedInvoiceId,
    },
    include: {
      thread: true,
    },
  });
}

export async function getChatThreads(projectId: string) {
  return prisma.chatThread.findMany({
    where: { projectId },
    include: { messages: { include: { sender: true } } },
    orderBy: { createdAt: "desc" },
  });
}
