import { prisma } from "@/lib/prisma";
import { Decimal } from "@prisma/client/runtime/library";

export async function calculateRemainingBalance(offerId: string) {
  const offer = await prisma.offer.findUnique({
    where: { id: offerId },
    include: {
      lineItems: { include: { invoiceLines: true } },
      changeOrders: true,
    },
  });

  if (!offer) throw new Error("Offer not found");

  const totalChangeOrders = offer.changeOrders.reduce(
    (sum: Decimal, change: { amount: Decimal }) => sum.add(change.amount),
    new Decimal(0),
  );
  const effectiveOfferTotal = offer.totalAmount.add(totalChangeOrders);

  const lineItems = offer.lineItems.map(
    (item: {
      invoiceLines: any[];
      quantity: Decimal;
      unitPrice: Decimal;
      id: string;
      description: string;
    }) => {
      const billedQuantity = item.invoiceLines.reduce(
        (sum: Decimal, line: { billedQuantity: Decimal }) =>
          sum.add(line.billedQuantity),
        new Decimal(0),
      );
      const billedAmount = item.invoiceLines.reduce(
        (sum: Decimal, line: { lineAmount: Decimal }) =>
          sum.add(line.lineAmount),
        new Decimal(0),
      );
      const lineTotal = item.quantity.mul(item.unitPrice);
      return {
        offerLineItemId: item.id,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        billedQuantity,
        billedAmount,
        remainingQuantity: item.quantity.sub(billedQuantity),
        remainingAmount: lineTotal.sub(billedAmount),
      };
    },
  );

  const offerTotalBilled = lineItems.reduce(
    (sum: Decimal, item: { billedAmount: Decimal }) =>
      sum.add(item.billedAmount),
    new Decimal(0),
  );
  return {
    offerId: offer.id,
    effectiveOfferTotal,
    offerTotalBilled,
    remainingOfferBalance: effectiveOfferTotal.sub(offerTotalBilled),
    lineItems,
  };
}

export async function createInvoiceDraftFromLogs({
  projectId,
  offerId,
  managerId,
  progressLogIds,
  notes,
}: {
  projectId: string;
  offerId: string;
  managerId: string;
  progressLogIds: string[];
  notes?: string;
}) {
  const logs = await prisma.progressLog.findMany({
    where: {
      id: { in: progressLogIds },
      projectId,
      invoiceLineId: null,
      isLocked: false,
      status: "UNBILLED",
    },
    include: { offerLineItem: true },
  });

  if (logs.length === 0) throw new Error("No eligible logs found");

  const offer = await prisma.offer.findUnique({
    where: { id: offerId },
    include: { lineItems: true, changeOrders: true },
  });
  if (!offer) throw new Error("Offer not found");

  const totalChangeOrders = offer.changeOrders.reduce(
    (sum: Decimal, change: { amount: Decimal }) => sum.add(change.amount),
    new Decimal(0),
  );
  const effectiveOfferTotal = offer.totalAmount.add(totalChangeOrders);

  const existingBilled = await prisma.invoiceLine.aggregate({
    _sum: { lineAmount: true },
    where: { offerLineItem: { offerId } },
  });
  const alreadyBilledAmount = existingBilled._sum.lineAmount ?? new Decimal(0);
  const draftAmount = logs.reduce(
    (sum: Decimal, log: { verifiedAmount: Decimal }) =>
      sum.add(log.verifiedAmount),
    new Decimal(0),
  );

  if (alreadyBilledAmount.add(draftAmount).gt(effectiveOfferTotal)) {
    throw new Error(
      "Draft exceeds available offer balance. Add a Change Order before invoicing more.",
    );
  }

  const lineItemTotals = await prisma.invoiceLine.groupBy({
    by: ["offerLineItemId"],
    _sum: { billedQuantity: true },
    where: { offerLineItem: { offerId } },
  });
  const billedQuantities = Object.fromEntries(
    lineItemTotals.map(
      (entry: {
        offerLineItemId: string;
        _sum: { billedQuantity: Decimal | null };
      }) => [
        entry.offerLineItemId,
        entry._sum?.billedQuantity ?? new Decimal(0),
      ],
    ),
  );

  for (const log of logs) {
    const billedSoFar = billedQuantities[log.offerLineItemId] ?? new Decimal(0);
    const totalAllowed = log.offerLineItem.quantity;
    if (billedSoFar.add(log.quantity).gt(totalAllowed)) {
      throw new Error(
        `Cannot invoice ${log.offerLineItem.description} beyond its original quantity.`,
      );
    }
  }

  const invoice = await prisma.invoice.create({
    data: {
      projectId,
      offerId,
      creatorId: managerId,
      status: "DRAFT",
      notes,
      totalAmount: draftAmount,
      remainingBalance: effectiveOfferTotal.sub(
        alreadyBilledAmount.add(draftAmount),
      ),
      invoiceLines: {
        create: logs.map(
          (log: {
            offerLineItemId: string;
            description: string;
            quantity: Decimal;
            offerLineItem: { unitPrice: Decimal };
            verifiedAmount: Decimal;
            id: string;
          }) => ({
            offerLineItemId: log.offerLineItemId,
            description: log.description,
            billedQuantity: log.quantity,
            unitPrice: log.offerLineItem.unitPrice,
            lineAmount: log.verifiedAmount,
            progressLogs: {
              connect: { id: log.id },
            },
          }),
        ),
      },
    },
    include: { invoiceLines: true },
  });

  await prisma.progressLog.updateMany({
    where: { id: { in: progressLogIds } },
    data: { isLocked: true, status: "PENDING" },
  });

  return invoice;
}

export async function finalizeInvoice(invoiceId: string) {
  const invoice = await prisma.invoice.update({
    where: { id: invoiceId },
    data: {
      status: "SENT",
      sentAt: new Date(),
    },
    include: {
      invoiceLines: { include: { progressLogs: true } },
    },
  });

  const progressLogIds = invoice.invoiceLines.flatMap(
    (line: { progressLogs: { id: string }[] }) =>
      line.progressLogs.map((log) => log.id),
  );
  await prisma.progressLog.updateMany({
    where: { id: { in: progressLogIds } },
    data: { status: "BILLED", billedAt: new Date(), isLocked: true },
  });

  return invoice;
}

export async function createProgressLog({
  projectId,
  userId,
  offerLineItemId,
  workDate,
  quantity,
  description,
}: {
  projectId: string;
  userId: string;
  offerLineItemId: string;
  workDate: string;
  quantity: number;
  description: string;
}) {
  const lineItem = await prisma.offerLineItem.findUnique({
    where: { id: offerLineItemId },
  });
  if (!lineItem) throw new Error("Offer line item not found");

  const verifiedAmount = lineItem.unitPrice.mul(quantity);
  return prisma.progressLog.create({
    data: {
      projectId,
      userId,
      offerLineItemId,
      workDate: new Date(workDate),
      description,
      quantity: new Decimal(quantity),
      verifiedAmount,
      status: "UNBILLED",
      isLocked: false,
    },
  });
}

export async function getUnbilledLogs(projectId: string) {
  return prisma.progressLog.findMany({
    where: {
      projectId,
      status: "UNBILLED",
      isLocked: false,
    },
    include: {
      offerLineItem: true,
      user: true,
    },
    orderBy: { workDate: "desc" },
  });
}

export async function getOfferLineItems(projectId: string) {
  return prisma.offerLineItem.findMany({
    where: { offer: { projectId } },
    include: { offer: true },
    orderBy: { createdAt: "asc" },
  });
}

export async function getProjectOffers(projectId: string) {
  return prisma.offer.findMany({
    where: { projectId },
    include: { lineItems: true, changeOrders: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getUnbilledLogsByOffer(
  projectId: string,
  offerId: string,
) {
  return prisma.progressLog.findMany({
    where: {
      projectId,
      status: "UNBILLED",
      isLocked: false,
      offerLineItem: { offerId },
    },
    include: {
      offerLineItem: true,
      user: true,
    },
    orderBy: { workDate: "desc" },
  });
}
