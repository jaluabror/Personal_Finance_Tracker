import { NextRequest, NextResponse, connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { googleOAuth } from "@/lib/google-oauth";
import { encryptToken } from "@/lib/gmail-encryption";

export async function GET(request: NextRequest) {
  await connection();

  const baseUrl =
  process.env.NEXTAUTH_URL || "http://localhost:3000";

  const redirect = (path: string) =>
    NextResponse.redirect(new URL(path, baseUrl));

  try {
    const session = await auth();

    if (!session?.user?.id) {
      return redirect("/login");
    }

    const state = request.nextUrl.searchParams.get("state");
    const savedState = request.cookies.get("gmail_oauth_state")?.value;
    const code = request.nextUrl.searchParams.get("code");
    const error = request.nextUrl.searchParams.get("error");

    const clearCookie = (response: NextResponse) => {
      response.cookies.delete("gmail_oauth_state");
      return response;
    };

    if (error) {
      return clearCookie(redirect("/dashboard/settings?gmail=denied"));
    }
    console.log("OAuth state check", {
    hasReceivedState: Boolean(state),
    hasSavedState: Boolean(savedState),
    matches: Boolean(state && savedState && state === savedState),
    host: request.nextUrl.host,
    });

    if (!state || !savedState || state !== savedState) {
      return clearCookie(redirect("/dashboard/settings?gmail=invalid"));
    }

    if (!code) {
      return clearCookie(redirect("/dashboard/settings?gmail=error"));
    }

    const { tokens } = await googleOAuth.getToken(code);
    googleOAuth.setCredentials(tokens);

    if (!tokens.refresh_token) {
      return clearCookie(redirect("/dashboard/settings?gmail=no_refresh_token"));
    }

    const { google } = await import("googleapis");

    const oauth2 = google.oauth2({
    version: "v2",
    auth: googleOAuth,
    });

    const userInfo = await oauth2.userinfo.get({
      auth: googleOAuth,
    });

    const email = userInfo.data.email;
    const googleAccountId = userInfo.data.id;

    if (!email || !googleAccountId) {
      return clearCookie(redirect("/dashboard/settings?gmail=error"));
    }

    await prisma.gmailConnection.upsert({
      where: {
        userId_email: {
          userId: session.user.id,
          email,
        },
      },
      create: {
        userId: session.user.id,
        email,
        googleAccountId,
        refreshTokenEncrypted: encryptToken(tokens.refresh_token),
        scope: tokens.scope || "",
      },
      update: {
        googleAccountId,
        refreshTokenEncrypted: encryptToken(tokens.refresh_token),
        scope: tokens.scope || "",
      },
    });

    return clearCookie(
      redirect("/dashboard/settings?gmail=connected")
    );
 } catch (error) {
  console.error("GMAIL CALLBACK ERROR:", error);

  const appUrl = process.env.NEXTAUTH_URL!;

return NextResponse.redirect(
  new URL("/dashboard/settings", appUrl)
);
}
}