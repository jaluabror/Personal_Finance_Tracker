import Sidebar from "./sidebar";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Suspense } from "react";
import { LanguageProvider } from "./language-context";
import { connection } from "next/server";

async function SidebarWithProfile() {
  const session = await auth();

  const user = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { image: true },
      })
    : null;

  return <Sidebar profileImage={user?.image || ""} />;
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  return (
    <LanguageProvider>
      <div className="flex min-h-screen bg-gray-100 dark:bg-gray-900">
        <Suspense fallback={<div className="w-20" />}>
          <SidebarWithProfile />
        </Suspense>

        <main className="min-w-0 flex-1 p-6">
          {children}
        </main>
      </div>
    </LanguageProvider>
  );
}