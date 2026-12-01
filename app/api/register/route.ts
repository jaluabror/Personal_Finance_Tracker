import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import { createHmac, randomInt } from "crypto";

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json();

    if (!email || !password || password.length < 8) {
      return NextResponse.json(
        { error: "Email wajib diisi dan password minimal 8 karakter" },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email sudah terdaftar" },
        { status: 409 }
      );
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.AUTH_SECRET) {
      throw new Error("Konfigurasi email atau AUTH_SECRET belum lengkap");
    }

    const otp = randomInt(0, 1000000).toString().padStart(6, "0");
    const otpHash = createHmac("sha256", process.env.AUTH_SECRET)
      .update(otp)
      .digest("hex");

    const hashedPassword = await bcrypt.hash(password, 12);

    await prisma.emailVerification.upsert({
      where: { email: normalizedEmail },
      update: {
        name: name?.trim() || null,
        password: hashedPassword,
        otpHash,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        attempts: 0,
      },
      create: {
        email: normalizedEmail,
        name: name?.trim() || null,
        password: hashedPassword,
        otpHash,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    try {
      await transporter.sendMail({
        from: `"Personal Finance Tracker" <${process.env.EMAIL_USER}>`,
        to: normalizedEmail,
        subject: "Kode Verifikasi Email",
        html: `
          <div style="font-family: Arial, sans-serif">
            <h2>Verifikasi Email</h2>
            <p>Masukkan kode OTP berikut untuk menyelesaikan registrasi:</p>
            <h1 style="letter-spacing: 8px">${otp}</h1>
            <p>Kode berlaku selama 10 menit.</p>
          </div>
        `,
      });
    } catch (error) {
      await prisma.emailVerification.deleteMany({
        where: { email: normalizedEmail },
      });
      throw error;
    }

    return NextResponse.json({
      message: "OTP berhasil dikirim ke email",
    });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim OTP. Coba lagi." },
      { status: 500 }
    );
  }
}