
import { NextResponse, connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  await connection();

  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const pending = await prisma.pendingGmailTransaction.findMany({
      where: {
        userId: session.user.id,
        status: "PENDING",
      },
      orderBy: {
        date: "desc",
      },
    });

    return NextResponse.json({
      total: pending.length,
      transactions: pending.map((item) => ({
        id: item.id,
        sender: item.sender,
        merchant: item.merchant,
        amount: item.amount?.toNumber() ?? null,
        type: item.type,
        date: item.date,
        status: item.status,
      })),
    });
  } catch (error) {
    console.error("GMAIL PENDING ERROR:", error);

    return NextResponse.json(
      { error: "Gagal mengambil transaksi pending" },
      { status: 500 }
    );
  }
}
