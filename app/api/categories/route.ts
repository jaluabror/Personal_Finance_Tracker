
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

    const userId = session.user.id;

    await prisma.category.createMany({
      data: [
        { name: "Gaji", type: "INCOME", userId },
        { name: "Bonus", type: "INCOME", userId },

        { name: "Makanan", type: "EXPENSE", userId },
        { name: "Transportasi", type: "EXPENSE", userId },
        { name: "Belanja", type: "EXPENSE", userId },
        { name: "Tagihan", type: "EXPENSE", userId },
        { name: "Hiburan", type: "EXPENSE", userId },

        { name: "Saham", type: "INVESTMENT", userId },
        { name: "Reksa Dana", type: "INVESTMENT", userId },
        { name: "Emas", type: "INVESTMENT", userId },
        { name: "Crypto", type: "INVESTMENT", userId },
        { name: "Obligasi", type: "INVESTMENT", userId },

        { name: "Emergency Fund", type: "SAVINGS", userId },
        { name: "Home Savings", type: "SAVINGS", userId },
        { name: "Vacation Savings", type: "SAVINGS", userId },
        { name: "Other Savings Accounts", type: "SAVINGS", userId },
      ],
      skipDuplicates: true,
    });

    const categories = await prisma.category.findMany({
      where: { userId },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(categories);
  } catch (error) {
    console.error("CATEGORY API ERROR:", error);

    return NextResponse.json(
      { error: "Gagal mengambil kategori" },
      { status: 500 }
    );
  }
}
