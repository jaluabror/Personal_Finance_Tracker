
import { NextResponse } from "next/server";
import { connection } from "next/server";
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

    const accounts = await prisma.savingsAccount.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    });

    const grouped = accounts.length
      ? await prisma.savingsEntry.groupBy({
          by: ["accountId", "type"],
          where: {
            accountId: {
              in: accounts.map((account) => account.id),
            },
          },
          _sum: { amount: true },
        })
      : [];

    const result = accounts.map((account) => {
      const deposits = grouped.find(
        (item) =>
          item.accountId === account.id &&
          item.type === "DEPOSIT"
      );

      const withdrawals = grouped.find(
        (item) =>
          item.accountId === account.id &&
          item.type === "WITHDRAWAL"
      );

      const totalDeposit = Number(deposits?._sum.amount ?? 0);
      const totalWithdrawal = Number(withdrawals?._sum.amount ?? 0);

      return {
        ...account,
        totalDeposit,
        totalWithdrawal,
        balance: totalDeposit - totalWithdrawal,
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("GET savings error:", error);

    return NextResponse.json(
      { error: "Gagal mengambil data tabungan" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  await connection();

  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { name } = await request.json();

    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > 100
    ) {
      return NextResponse.json(
        { error: "Nama tabungan tidak valid" },
        { status: 400 }
      );
    }

    const account = await prisma.savingsAccount.create({
      data: {
        name: name.trim(),
        userId: session.user.id,
      },
    });

    return NextResponse.json(
      { ...account, balance: 0 },
      { status: 201 }
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Nama tabungan sudah digunakan" },
        { status: 409 }
      );
    }

    console.error("POST savings error:", error);

    return NextResponse.json(
      { error: "Gagal membuat tabungan" },
      { status: 500 }
    );
  }
}
