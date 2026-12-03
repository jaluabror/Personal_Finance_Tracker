
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

type Context = {
  params: Promise<{ accountId: string }>;
};

export async function GET(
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
        { error: "Invalid account ID" },
        { status: 400 }
      );
    }

    const account = await prisma.savingsAccount.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!account) {
      return NextResponse.json(
        { error: "Tabungan tidak ditemukan" },
        { status: 404 }
      );
    }

    const entries = await prisma.savingsEntry.findMany({
      where: { accountId: id },
      orderBy: { date: "desc" },
    });

    return NextResponse.json(entries);
  } catch (error) {
    console.error("GET savings entries error:", error);

    return NextResponse.json(
      { error: "Gagal mengambil riwayat tabungan" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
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
        { error: "Invalid account ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { title, amount, type, date } = body;
    const value = Number(amount);

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 150 ||
      !["DEPOSIT", "WITHDRAWAL"].includes(type) ||
      !Number.isFinite(value) ||
      value <= 0 ||
      Math.round(value * 100) !== value * 100 ||
      value > 9999999999999.99 ||
      (date !== undefined &&
        (typeof date !== "string" ||
          isNaN(new Date(date).getTime())))
    ) {
      return NextResponse.json(
        { error: "Data transaksi tabungan tidak valid" },
        { status: 400 }
      );
    }

    const entry = await prisma.$transaction(
      async (tx) => {
        const account = await tx.savingsAccount.findFirst({
          where: {
            id,
            userId: session.user.id,
          },
        });

        if (!account) {
          throw new Error("ACCOUNT_NOT_FOUND");
        }

        const entries = await tx.savingsEntry.groupBy({
          by: ["type"],
          where: { accountId: id },
          _sum: { amount: true },
        });

        const deposits = Number(
          entries.find((item) => item.type === "DEPOSIT")?._sum.amount ?? 0
        );

        const withdrawals = Number(
          entries.find((item) => item.type === "WITHDRAWAL")?._sum.amount ?? 0
        );

        const balanceCents = Math.round(
          (deposits - withdrawals) * 100
        );

        const amountCents = Math.round(value * 100);

        if (
          type === "WITHDRAWAL" &&
          amountCents > balanceCents
        ) {
          throw new Error("INSUFFICIENT_BALANCE");
        }

        return tx.savingsEntry.create({
          data: {
            title: title.trim(),
            amount: value,
            type,
            accountId: account.id,
            ...(date ? { date: new Date(date) } : {}),
          },
        });
      },
      {
        isolationLevel: "Serializable",
      }
    );

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "ACCOUNT_NOT_FOUND") {
        return NextResponse.json(
          { error: "Tabungan tidak ditemukan" },
          { status: 404 }
        );
      }

      if (error.message === "INSUFFICIENT_BALANCE") {
        return NextResponse.json(
          { error: "Saldo tabungan tidak mencukupi" },
          { status: 400 }
        );
      }
    }

    console.error("POST savings entry error:", error);

    return NextResponse.json(
      { error: "Gagal menyimpan transaksi tabungan" },
      { status: 500 }
    );
  }
}
