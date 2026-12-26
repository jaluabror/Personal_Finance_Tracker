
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

    const pending = await prisma.pendingGmailTransaction.findFirst({
      where: {
        id,
        userId,
        status: "PENDING",
      },
    });

    if (!pending) {
      return NextResponse.json(
        { error: "Transaksi pending tidak ditemukan" },
        { status: 404 }
      );
    }

    await prisma.pendingGmailTransaction.update({
      where: { id },
      data: { status: "REJECTED" },
    });

    return NextResponse.json({
      message: "Transaksi berhasil ditolak",
    });
  } catch (error) {
    console.error("GMAIL REJECT ERROR:", error);

    return NextResponse.json(
      { error: "Gagal menolak transaksi" },
      { status: 500 }
    );
  }
}
