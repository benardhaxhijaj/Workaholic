import { prisma } from "@/lib/prisma";

export async function scheduleWeeklyReminder(
  projectId: string,
  invoiceId: string,
  dueDate: string,
) {
  return prisma.reminder.create({
    data: {
      projectId,
      invoiceId,
      title: "Weekly progress draw reminder",
      dueDate: new Date(dueDate),
    },
  });
}

export async function getOpenReminders(projectId: string) {
  return prisma.reminder.findMany({
    where: { projectId, status: "OPEN" },
    orderBy: { dueDate: "asc" },
  });
}

export async function closeReminder(reminderId: string) {
  return prisma.reminder.update({
    where: { id: reminderId },
    data: { status: "CLOSED" },
  });
}
