
import { NextResponse, connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

type Context = {
  params: Promise<{ accountId: string }>;
};

export async function DELETE(
  _request: Request,
  { params }: Context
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

    const { accountId } = await params;
    const id = Number(accountId);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "ID tabungan tidak valid" },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      const account = await tx.savingsAccount.findFirst({
        where: {
          id,
          userId: session.user.id,
        },
      });

      if (!account) {
        throw new Error("ACCOUNT_NOT_FOUND");
      }

      // Menghapus rekening sekaligus seluruh riwayatnya
      await tx.savingsAccount.delete({
        where: { id },
      });
    });

    return NextResponse.json({
      message: "Tabungan berhasil dihapus",
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "ACCOUNT_NOT_FOUND"
    ) {
      return NextResponse.json(
        { error: "Tabungan tidak ditemukan" },
        { status: 404 }
      );
    }

    console.error("DELETE savings error:", error);

    return NextResponse.json(
      { error: "Gagal menghapus tabungan" },
      { status: 500 }
    );
  }
}
