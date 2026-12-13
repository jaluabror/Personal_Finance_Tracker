
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useLanguage } from "../../../language-context";

type Category = {
  id: number;
  name: string;
  type: "INCOME" | "EXPENSE" | "INVESTMENT";
};

export default function EditTransactionClient() {
  const { language } = useLanguage();

  return (
    <Suspense fallback={<p>{language === "id" ? "Memuat..." : "Loading..."}</p>}>
      <EditTransactionForm />
    </Suspense>
  );
}

function EditTransactionForm() {
  const { language } = useLanguage();
  const idLang = language === "id";
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"INCOME" | "EXPENSE" | "INVESTMENT">("EXPENSE");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [transactionRes, categoryRes] = await Promise.all([
          fetch("/api/transactions"),
          fetch("/api/categories"),
        ]);

        const transactions = await transactionRes.json();
        const categoryData = await categoryRes.json();

        if (!transactionRes.ok || !categoryRes.ok) {
          setError(idLang ? "Gagal mengambil data" : "Failed to retrieve data");
          return;
        }

        if (!Array.isArray(transactions) || !Array.isArray(categoryData)) {
          setError(idLang ? "Format data tidak valid" : "Invalid data format");
          return;
        }

        const transaction = transactions.find(
          (item: { id: number; source?: string }) =>
            item.id === Number(id) && item.source !== "SAVINGS"
        );

        if (!transaction) {
          setError(idLang ? "Transaksi tidak ditemukan" : "Transaction not found");
          return;
        }

        setCategories(categoryData);
        setTitle(transaction.title);
        setAmount(String(transaction.amount));
        setType(transaction.type);
        setCategoryId(String(transaction.categoryId));
        setDate(new Date(transaction.date).toISOString().split("T")[0]);
      } catch {
        setError(idLang ? "Gagal mengambil data transaksi" : "Failed to load transaction");
      }
    }

    loadData();
  }, [id, idLang]);

  const filteredCategories = categories.filter(
    (category) => category.type === type
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/transactions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: Number(id),
          title,
          amount: Number(amount),
          type,
          categoryId: Number(categoryId),
          date,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || (idLang ? "Gagal mengubah transaksi" : "Failed to edit transaction"));
        return;
      }

      router.push("/dashboard/transactions");
      router.refresh();
    } catch {
      setError(idLang ? "Terjadi kesalahan" : "An error occurred");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <div className="mx-auto max-w-xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <h1 className="mb-6 text-2xl font-bold">
          {idLang ? "Ubah Transaksi" : "Edit Transaction"}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">
              {idLang ? "Judul" : "Title"}
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              {idLang ? "Jumlah (Rp)" : "Amount (Rp)"}
            </label>
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              {idLang ? "Jenis" : "Type"}
            </label>
            <select
              value={type}
              onChange={(e) => {
                const nextType = e.target.value as "INCOME" | "EXPENSE" | "INVESTMENT";
                setType(nextType);
                setCategoryId("");
              }}
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="EXPENSE">{idLang ? "Pengeluaran" : "Expense"}</option>
              <option value="INCOME">{idLang ? "Pemasukan" : "Income"}</option>
              <option value="INVESTMENT">{idLang ? "Investasi" : "Investment"}</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              {idLang ? "Kategori" : "Category"}
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="">
                {idLang ? "Pilih kategori" : "Select a category"}
              </option>
              {filteredCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              {idLang ? "Tanggal" : "Date"}
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading || !date || !categoryId}
            className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {loading
              ? idLang ? "Menyimpan..." : "Saving..."
              : idLang ? "Simpan Perubahan" : "Save Changes"}
          </button>
        </form>
      </div>
    </main>
  );
}
