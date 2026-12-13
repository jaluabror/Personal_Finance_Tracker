export const instant = false;
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import ProfileForm from "./profile-form";
import { prisma } from "@/lib/prisma";
import T from "../translated-text";

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
  where: { id: session.user.id },
  select: {
    name: true,
    email: true,
    image: true,
  },
});

  return (
  <div className="mx-auto max-w-xl p-6 text-gray-900 dark:text-white">
    <div className="mx-auto max-w-xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <h1 className="mb-6 text-2xl font-bold"><T id="Profil Saya" en="My Profile" /></h1>

      <ProfileForm
        initialName={user?.name || ""}
        email={user?.email || ""}
        initialImage={user?.image || ""}
      />
    </div>
  </div>
);
}