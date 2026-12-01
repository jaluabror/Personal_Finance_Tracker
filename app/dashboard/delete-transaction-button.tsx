"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteTransactionButton({
  id,
}: {
  id: number;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Yakin mau hapus transaksi ini?")) return;

    setLoading(true);

    try {
      const response = await fetch("/api/transactions", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Gagal menghapus transaksi");
        return;
      }

      router.refresh();
    } catch {
      alert("Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-600 hover:bg-red-200 disabled:opacity-50"
    >
      {loading ? "Menghapus..." : "Hapus"}
    </button>
  );
}