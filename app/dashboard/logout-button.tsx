"use client";

import { signOut } from "next-auth/react";

export default function LogoutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="rounded-lg bg-red-100 px-4 py-2 text-sm text-red-600 hover:bg-red-200"
    >
      Logout
    </button>
  );
}