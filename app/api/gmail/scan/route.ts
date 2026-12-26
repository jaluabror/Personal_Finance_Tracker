
import { NextResponse, connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { decryptToken } from "@/lib/gmail-encryption";
import { google } from "googleapis";

function decodeBody(data?: string | null) {
  if (!data) return "";
  return Buffer.from(
    data.replace(/-/g, "+").replace(/_/g, "/"),
    "base64"
  ).toString("utf8");
}

function getEmailBody(payload: any): string {
  if (payload.body?.data) {
    return decodeBody(payload.body.data);
  }

  for (const part of payload.parts || []) {
    const body = getEmailBody(part);
    if (body) return body;
  }

  return "";
}

function stripHtml(html: string) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}




function parseMoney(value: string): number | null {
  const cleaned = value.replace(/[^\d.,]/g, "");
  if (!cleaned) return null;

  let normalized = cleaned;

  const lastDot = cleaned.lastIndexOf(".");
  const lastComma = cleaned.lastIndexOf(",");

  if (lastDot !== -1 && lastComma !== -1) {
    if (lastDot > lastComma) {
      normalized = cleaned.replace(/,/g, "");
    } else {
      normalized = cleaned.replace(/\./g, "").replace(",", ".");
    }
  } else if (lastComma !== -1) {
    const decimals = cleaned.length - lastComma - 1;
    normalized = decimals === 2
      ? cleaned.replace(",", ".")
      : cleaned.replace(/,/g, "");
  } else if (lastDot !== -1) {
    const decimals = cleaned.length - lastDot - 1;
    normalized = decimals === 2
      ? cleaned
      : cleaned.replace(/\./g, "");
  }

  const amount = Number(normalized);
  return Number.isFinite(amount) ? amount : null;
}

function parseTransaction(text: string) {
  const normalized = text.toLowerCase();

  const bcaAmountMatch = text.match(
    /\bAmount\s*:\s*(?:IDR|Rp\.?)\s*([\d.,]+)/i
  );

  const bcaFeeMatch = text.match(
    /\bFee\s*:\s*(?:IDR|Rp\.?)\s*([\d.,]+)/i
  );

  const totalMatch = text.match(
    /\bTotal\s*(?:Transaksi|Pembayaran|Payment)?\s*:?\s*(?:Rp\.?|IDR)\s*([\d.,]+)/i
  );

  const amountMatch =
    totalMatch ||
    text.match(
      /(?:nominal transfer|nominal|amount)\s*:?\s*(?:rp\.?|idr)\s*([\d.,]+)/i
    ) ||
    text.match(/(?:rp\.?|idr)\s*([\d.,]+)/i);

  let amount = amountMatch
    ? parseMoney(amountMatch[1])
    : null;

  if (bcaAmountMatch) {
    const transferAmount = parseMoney(bcaAmountMatch[1]);
    const fee = bcaFeeMatch
      ? parseMoney(bcaFeeMatch[1]) ?? 0
      : 0;

    amount = transferAmount !== null
      ? transferAmount + fee
      : null;
  }

  let type: "INCOME" | "EXPENSE" | "UNKNOWN" = "UNKNOWN";

const isFailed =
  /\bstatus\s*:\s*failed\b/i.test(text);

const isBcaTransferIn =
  /transfer type\s*:\s*transfer from\b/i.test(text);

const isBcaTransferOut =
  /transfer type\s*:\s*transfer to\b/i.test(text);

if (isFailed) {
  type = "UNKNOWN";
} else if (isBcaTransferIn) {
  type = "INCOME";
} else if (isBcaTransferOut) {
  type = "EXPENSE";
} else if (
  /uang masuk|dana masuk|transfer masuk|menerima transfer|berhasil menerima|kredit masuk|payment received|received/.test(normalized)
) {
  type = "INCOME";
} else if (
  /berhasil melakukan transfer|transfer keluar|transfer ke|uang keluar|dana keluar|transaksi debit|pembayaran|belanja|pembelian|withdrawal|purchase|payment successful|qr payment|qris payment/.test(normalized)
) {
  type = "EXPENSE";
}

  return { amount, type };
}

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

    const connectionData = await prisma.gmailConnection.findFirst({
      where: { userId },
    });

    if (!connectionData) {
      return NextResponse.json(
        { error: "Gmail belum terhubung" },
        { status: 404 }
      );
    }

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    oauth2Client.setCredentials({
      refresh_token: decryptToken(
        connectionData.refreshTokenEncrypted
      ),
    });

    const gmail = google.gmail({
      version: "v1",
      auth: oauth2Client,
    });

    const list = await gmail.users.messages.list({
      userId: "me",
      q: "newer_than:30d {transaksi pembayaran transfer debit kredit receipt payment}",
      maxResults: 30,
    });

    let saved = 0;
    let duplicates = 0;
    let skipped = 0;

    const messages = await Promise.all(
      (list.data.messages || []).map(async (message) => {
        const result = await gmail.users.messages.get({
          userId: "me",
          id: message.id!,
          format: "full",
        });

        const headers = result.data.payload?.headers || [];

        const getHeader = (name: string) =>
          headers.find(
            (h) => h.name?.toLowerCase() === name.toLowerCase()
          )?.value || "";

        const rawBody = getEmailBody(result.data.payload || {});
        const body = stripHtml(rawBody);

        const subject = getHeader("Subject");
        const from = getHeader("From");
        const text = `${subject} ${body}`;

        const parsed = parseTransaction(text);

        const sender =
          from.match(/^"?([^"<]+)"?\s*</)?.[1]?.trim() ||
          from.split("@")[0] ||
          "Unknown";
     
        const btnMerchant =
  body.match(
    /^(.+?)\s+Nomor Rekening Penerima\b/i
  )?.[1]?.trim() || "";

const merchant =
  body.match(/\bNama Penerima\s*:?\s*(.+?)(?=\s+(?:Nomor Rekening|Nomor Referensi|Jenis Transaksi)\b|$)/i)?.[1]?.trim() ||
  btnMerchant ||
  body.match(
  /\bBeneficiary Name\s*:?\s*(.+?)(?=\s+(?:Beneficiary Bank|Beneficiary Account No\.?|Save to Beneficiary List|Transfer Amount|Amount|Fee|Remarks|Reference No\.?|Transfer Method|Transaction Purpose)\b|$)/i
)?.[1]?.trim() ||
  body.match(/Nama Toko\s*:?\s*(.+?)(?=\s+(?:Lokasi|Merchant PAN|Terminal ID)\b|$)/i)?.[1]?.trim() ||
  body.match(/Pembayaran Ke\s*:?\s*(.+?)(?=\s+(?:Nominal|Total|Tips)\b|$)/i)?.[1]?.trim() ||
  body.match(/Transfer ke\s*:?\s*(.+?)(?=\s+(?:Nomor Rekening|Nomor Referensi)\b|$)/i)?.[1]?.trim() ||
  body.match(/Payment to\s*:\s*(.+?)(?=\s+Merchant Location\b|$)/i)?.[1]?.trim() ||
  "Unknown";
        
const monthMap: Record<string, string> = {
  jan: "01", januari: "01",
  feb: "02", februari: "02",
  mar: "03", maret: "03",
  apr: "04", april: "04",
  mei: "05", may: "05",
  jun: "06", juni: "06",
  jul: "07", juli: "07",
  aug: "08", agustus: "08",
  sep: "09", september: "09",
  oct: "10", oktober: "10",
  nov: "11", november: "11",
  dec: "12", desember: "12",
};

const dateText =
  body.match(
    /(?:Tanggal\/Waktu|Transaction Date)\s*:?\s*(\d{1,2}\/\d{1,2}\/\d{4}\s*[-,]?\s*\d{2}:\d{2}(?::\d{2})?)/i
  )?.[1] ||
  body.match(
    /(?:Tanggal\/Waktu|Transaction Date)\s*:?\s*(\d{1,2}\s+\w+\s+\d{4}\s+\d{2}:\d{2}(?::\d{2})?)/i
  )?.[1];

let transactionDate: Date | null = null;

if (dateText) {
  const numericDate = dateText.match(
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})\s*[-,]?\s*(\d{2}):(\d{2})(?::(\d{2}))?/
  );

  const textDate = dateText.match(
  /^(\d{1,2})\s+(\w+)\s+(\d{4}),?\s+(\d{2}):(\d{2})(?::(\d{2}))?/i
);

  if (numericDate) {
    const [, day, month, year, hour, minute, second = "00"] = numericDate;

    transactionDate = new Date(
      `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}T${hour}:${minute}:${second}+07:00`
    );
  } else if (textDate) {
    const [, day, monthName, year, hour, minute, second = "00"] = textDate;
    const month = monthMap[monthName.toLowerCase()];

    if (month) {
      transactionDate = new Date(
        `${year}-${month}-${day.padStart(2, "0")}T${hour}:${minute}:${second}+07:00`
      );
    }
  }
}

if (!transactionDate && result.data.internalDate) {
  transactionDate = new Date(Number(result.data.internalDate));
}


        const messageId = result.data.id;

if (!messageId) {
  skipped++;
  return null;
}

if (!transactionDate || Number.isNaN(transactionDate.getTime())) {
  console.log("SKIPPED DATE:", {
    messageId,
    subject,
    date: transactionDate,
    body: body.slice(0, 500),
  });
  skipped++;
  return null;
}

if (parsed.amount === null || parsed.type === "UNKNOWN") {
  console.log("SKIPPED PARSER:", {
    messageId,
    subject,
    amount: parsed.amount,
    type: parsed.type,
    body: body.slice(0, 500),
  });
  skipped++;
  return null;
}

const existing = await prisma.pendingGmailTransaction.findUnique({
  where: {
    userId_gmailMessageId: {
      userId,
      gmailMessageId: messageId,
    },
  },
});

if (existing) {
  if (existing.status === "PENDING") {
    await prisma.pendingGmailTransaction.update({
      where: { id: existing.id },
      data: {
        sender,
        merchant,
        amount: parsed.amount,
        type: parsed.type,
        date: transactionDate,
      },
    });

    saved++;

    return {
      id: messageId,
      sender,
      merchant,
      amount: parsed.amount,
      type: parsed.type,
      date: transactionDate.toISOString(),
      status: "PENDING",
    };
  }

  duplicates++;
  return null;
}

await prisma.pendingGmailTransaction.create({
  data: {
    userId,
    gmailMessageId: messageId,
    sender,
    merchant,
    amount: parsed.amount,
    type: parsed.type,
    date: transactionDate,
    status: "PENDING",
  },
});

saved++;

return {
  id: messageId,
  sender,
  merchant,
  amount: parsed.amount,
  type: parsed.type,
  date: transactionDate.toISOString(),
  status: "PENDING",
 };
      })
    );

     const pendingCount = await prisma.pendingGmailTransaction.count({
      where: {
        userId,
        status: "PENDING",
      },
    });

    return NextResponse.json({
      email: connectionData.email,
      scanned: (list.data.messages || []).length,
      saved,
      duplicates,
      skipped,
      pendingCount,
      transactions: messages.filter(Boolean),
    });
  } catch (error) {
    console.error("GMAIL SCAN ERROR:", error);

    return NextResponse.json(
      { error: "Gagal memindai email transaksi" },
      { status: 500 }
    );
  }
}