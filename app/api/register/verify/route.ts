import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createHmac, timingSafeEqual } from "crypto";

export async function POST(request: Request) {
  try {
    const { email, otp } = await request.json();

    if (!email || !/^\d{6}$/.test(otp || "")) {
      return NextResponse.json(
        { error: "Email atau kode OTP tidak valid" },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const verification = await prisma.emailVerification.findUnique({
      where: { email: normalizedEmail },
    });

    if (!verification) {
      return NextResponse.json(
        { error: "Data verifikasi tidak ditemukan. Daftar ulang." },
        { status: 404 }
      );
    }

    if (verification.expiresAt < new Date()) {
      await prisma.emailVerification.delete({
        where: { email: normalizedEmail },
      });

      return NextResponse.json(
        { error: "OTP sudah kedaluwarsa. Silakan daftar ulang." },
        { status: 400 }
      );
    }

    if (verification.attempts >= 5) {
      await prisma.emailVerification.delete({
        where: { email: normalizedEmail },
      });

      return NextResponse.json(
        { error: "Terlalu banyak percobaan. Silakan daftar ulang." },
        { status: 429 }
      );
    }

    const secret = process.env.AUTH_SECRET;

    if (!secret) {
      throw new Error("AUTH_SECRET belum diatur");
    }

    const submittedHash = createHmac("sha256", secret)
      .update(otp)
      .digest("hex");

    const valid = timingSafeEqual(
      Buffer.from(submittedHash, "hex"),
      Buffer.from(verification.otpHash, "hex")
    );

    if (!valid) {
      await prisma.emailVerification.update({
        where: { email: normalizedEmail },
        data: { attempts: { increment: 1 } },
      });

      return NextResponse.json(
        { error: "Kode OTP salah" },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      await prisma.emailVerification.delete({
        where: { email: normalizedEmail },
      });

      return NextResponse.json(
        { error: "Email sudah terdaftar" },
        { status: 409 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.user.create({
        data: {
          name: verification.name,
          email: verification.email,
          password: verification.password,
          categories: {
            create: [
              { name: "Gaji", type: "INCOME" },
              { name: "Bonus", type: "INCOME" },
              { name: "Makanan", type: "EXPENSE" },
              { name: "Transportasi", type: "EXPENSE" },
              { name: "Belanja", type: "EXPENSE" },
              { name: "Tagihan", type: "EXPENSE" },
              { name: "Hiburan", type: "EXPENSE" },
              { name: "Stocks", type: "INVESTMENT" },
              { name: "Mutual Funds", type: "INVESTMENT" },
              { name: "Gold", type: "INVESTMENT" },
              { name: "Crypto", type: "INVESTMENT" },
              { name: "Bonds", type: "INVESTMENT" },
              { name: "Emergency Fund", type: "SAVINGS" },
              { name: "Home Savings", type: "SAVINGS" },
              { name: "Vacation Savings", type: "SAVINGS" },
              { name: "Other Savings Accounts", type: "SAVINGS" },
            ],
          },
        },
      });

      await tx.emailVerification.delete({
        where: { email: normalizedEmail },
      });
    });

    return NextResponse.json({
      message: "Email berhasil diverifikasi. Akun berhasil dibuat.",
    });
  } catch (error) {
    console.error("OTP verification error:", error);
    return NextResponse.json(
      { error: "Verifikasi gagal. Coba lagi." },
      { status: 500 }
    );
  }
}