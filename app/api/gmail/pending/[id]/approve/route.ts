
import { NextResponse, connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await connection();

  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const userId = session.user.id;

    const result = await prisma.$transaction(
  async (tx) => {
      const pending = await tx.pendingGmailTransaction.findFirst({
        where: { id, userId, status: "PENDING" },
      });

      if (!pending) {
        throw new Error("Transaksi pending tidak ditemukan");
      }

      if (!pending.amount || !pending.type || !pending.date) {
        throw new Error("Data transaksi belum lengkap");
      }

      const categoryName =
        pending.type === "EXPENSE" ? "Lainnya" : "Lainnya";

      const category = await tx.category.upsert({
        where: {
          name_userId_type: {
            name: categoryName,
            userId,
            type: pending.type,
          },
        },
        update: {},
        create: {
          name: categoryName,
          userId,
          type: pending.type,
        },
      });

      const transaction = await tx.transaction.create({
        data: {
          title:
            pending.merchant !== "Unknown"
              ? pending.merchant
              : pending.sender,
          amount: pending.amount,
          type: pending.type,
          date: pending.date,
          userId,
          categoryId: category.id,
          source: pending.sender,
          gmailMessageId: pending.gmailMessageId,
          needsReview: false,
        },
      });

      await tx.pendingGmailTransaction.update({
        where: { id },
        data: { status: "APPROVED" },
      });

      return transaction;
      },
  {
    maxWait: 10000,
    timeout: 20000,
  }
);

    return NextResponse.json({
      message: "Transaksi berhasil disetujui",
      transaction: result,
    });
  } catch (error) {
    console.error("GMAIL APPROVE ERROR:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Gagal menyetujui transaksi",
      },
      { status: 400 }
    );
  }
}
