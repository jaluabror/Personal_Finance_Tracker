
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

    const result = await prisma.$transaction(async (tx) => {
      const pending = await tx.pendingGmailTransaction.findFirst({
        where: { id, userId, status: "PENDING" },
      });

      if (!pending) {
        throw new Error("Transaksi pending tidak ditemukan");
      }

      if (!pending.amount || !pending.type || !pending.date) {
        throw new Error("Data transaksi belum lengkap");
      }

      const merchant = pending.merchant.toLowerCase();

let categoryName = "Lainnya";

if (
  /bakmi|mie|ayam|roti|kopi|resto|restaurant|warung|food|cafe|kedai/.test(merchant)
) {
  categoryName = "Makanan";
} else if (
/grab|gojek|uber|bluebird|taxi|bus|kereta|mrt|krl|transjakarta|ojek|toll|e-toll|pertamina|shell|bp|spbu|bensin|bbm|parkir|parking membership/.test(merchant)
) {
  categoryName = "Transportasi";
} else if (
  /alfamart|indomaret|supermarket|minimarket|hypermart|transmart|lottemart|giant|carrefour|mall|tokopedia|shopee|lazada|blibli|bukalapak|tiktok shop/.test(merchant)
) {
  categoryName = "Belanja";
} else if (
  /pln|pdam|listrik|air|internet|wifi|indihome|telkomsel|xl|axis|im3|smartfren|bpjs|pulsa|token listrik|pascabayar|prabayar/.test(merchant)
) {
  categoryName = "Tagihan";
} else if (
 /bioskop|cinema|xxi|cgv|cinepolis|netflix|spotify|youtube premium|disney\+|viu|vidio|prime video|steam|playstation|xbox|nintendo|mobile legends|pubg|free fire/.test(merchant)
) {
  categoryName = "Hiburan";
}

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
    });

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
