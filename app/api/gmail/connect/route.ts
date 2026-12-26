import { NextResponse, connection } from "next/server";
import { auth } from "@/auth";
import { googleOAuth } from "@/lib/google-oauth";
import { randomBytes } from "crypto";

export async function GET() {
  await connection();

  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.redirect(
      new URL("/login", process.env.AUTH_URL || "http://localhost:3000")
    );
  }

  const state = randomBytes(32).toString("hex");

  const url = googleOAuth.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: [
      "openid",
      "email",
      "profile",
      "https://www.googleapis.com/auth/gmail.readonly",
    ],
    state,
  });

  const response = NextResponse.redirect(url);

  response.cookies.set("gmail_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  return response;
}