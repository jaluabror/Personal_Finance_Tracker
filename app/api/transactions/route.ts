import { NextResponse, connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// GET: Mengambil transaksi milik user yang login

export async function GET() {
  await connection();

  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Ambil ID Gmail yang sudah disetujui
    const approvedGmail = await prisma.pendingGmailTransaction.findMany({
      where: {
        userId,
        status: "APPROVED",
      },
      select: {
        gmailMessageId: true,
      },
    });

    const approvedGmailIds = approvedGmail.map(
      (item) => item.gmailMessageId
    );

    const [transactions, savingsEntries] = await Promise.all([
      prisma.transaction.findMany({
        where: {
          userId,
          OR: [
            { gmailMessageId: null },
            { gmailMessageId: { in: approvedGmailIds } },
          ],
        },
        orderBy: { date: "desc" },
        include: { category: true },
      }),

      prisma.savingsEntry.findMany({
        where: {
          account: { userId },
        },
        include: {
          account: {
            select: { name: true },
          },
        },
        orderBy: { date: "desc" },
      }),
    ]);

    const normalTransactions = transactions.map((item) => ({
      ...item,
      source: item.gmailMessageId ? "GMAIL" : "TRANSACTION",
    }));

    const savingsTransactions = savingsEntries.map((item) => ({
      id: item.id,
      title: item.title,
      amount: item.amount,
      type: "SAVINGS",
      savingsType: item.type,
      date: item.date,
      createdAt: item.createdAt,
      categoryId: null,
      category: {
        name:
          item.type === "DEPOSIT"
            ? "Savings Deposit"
            : "Savings Withdrawal",
      },
      accountName: item.account.name,
      source: "SAVINGS",
    }));

    const combined = [
      ...normalTransactions,
      ...savingsTransactions,
    ].sort(
      (a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return NextResponse.json(combined);
  } catch (error) {
    console.error("GET transactions error:", error);

    return NextResponse.json(
      { error: "Failed to process the transaction" },
      { status: 500 }
    );
  }
}

// POST: Menambahkan transaksi baru
export async function POST(request: Request) {
  await connection();
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, amount, type, categoryId, date } = body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      !["INCOME", "EXPENSE", "INVESTMENT"].includes(type) ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0 ||
      !Number.isInteger(Number(categoryId))
    ) {
      return NextResponse.json(
        { error: "Invalid transaction data" },
        { status: 400 }
      );
    }

    const category = await prisma.category.findFirst({
      where: {
        id: Number(categoryId),
        userId: session.user.id,
        type,
      },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 400 }
      );
    }

    const transaction = await prisma.transaction.create({
      data: {
        title: title.trim(),
        amount: Number(amount),
        type,
        categoryId: category.id,
        userId: session.user.id,
        ...(date ? { date: new Date(date) } : {}),
      },
      include: { category: true },
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    console.error("POST transaction error:", error);
    return NextResponse.json(
      { error: "Failed to save transaction" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  await connection();
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await request.json();

    if (!Number.isInteger(Number(id))) {
      return NextResponse.json(
        { error: "Invalid ID" },
        { status: 400 }
      );
    }

    const deleted = await prisma.transaction.deleteMany({
      where: {
        id: Number(id),
        userId: session.user.id,
      },
    });

    if (deleted.count === 0) {
      return NextResponse.json(
        { error: "No transactions found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "The transaction was successfully deleted" });
  } catch (error) {
    console.error("DELETE transaction error:", error);

    return NextResponse.json(
      { error: "Failed to delete transaction" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  await connection();
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id, title, amount, type, categoryId, date } =
      await request.json();

    if (
      !Number.isInteger(Number(id)) ||
      typeof title !== "string" ||
      !title.trim() ||
      !["INCOME", "EXPENSE", "INVESTMENT"].includes(type) ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0 ||
      !Number.isInteger(Number(categoryId)) ||
      !date ||
      isNaN(new Date(date).getTime())
    ) {
      return NextResponse.json(
        { error: "Invalid transaction data" },
        { status: 400 }
      );
    }

    const category = await prisma.category.findFirst({
      where: {
        id: Number(categoryId),
        userId: session.user.id,
        type,
      },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 400 }
      );
    }

    const updated = await prisma.transaction.updateMany({
      where: {
        id: Number(id),
        userId: session.user.id,
      },
      data: {
        title: title.trim(),
        amount: Number(amount),
        type,
        categoryId: category.id,
        date: new Date(date),
      },
    });

    if (updated.count === 0) {
      return NextResponse.json(
        { error: "No transactions found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "The transaction was successfully updated" });
  } catch (error) {
    console.error("PUT transaction error:", error);

    return NextResponse.json(
      { error: "Failed to edit transaction" },
      { status: 500 }
    );
  }
}