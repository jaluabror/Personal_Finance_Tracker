import { NextResponse, connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  await connection();

  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const connections = await prisma.gmailConnection.findMany({
    where: { userId: session.user.id },
    select: {
      id: true,
      email: true,
      createdAt: true,
    },
  });

  return NextResponse.json(connections);
}