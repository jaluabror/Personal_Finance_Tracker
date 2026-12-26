export const instant = false;

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import PendingTransactions from "./pending-transactions";

export default async function PendingPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const transactions = await prisma.pendingGmailTransaction.findMany({
    where: {
      userId: session.user.id,
      status: "PENDING",
    },
    orderBy: {
      date: "desc",
    },
  });

  const data = transactions.map((item) => ({
    id: item.id,
    sender: item.sender,
    merchant: item.merchant,
    amount: item.amount?.toNumber() ?? null,
    type: item.type,
    date: item.date?.toISOString() ?? null,
  }));

  return <PendingTransactions initialTransactions={data} />;
}