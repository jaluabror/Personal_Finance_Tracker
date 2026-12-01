"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";


type Category = {
  id: number;
  name: string;
  type: "INCOME" | "EXPENSE" | "INVESTMENT" | "SAVINGS";
};

type Transaction = {
  title: string;
  amount: string;
  type: "INCOME" | "EXPENSE" | "INVESTMENT" | "SAVINGS";
  categoryId: number;
  date: string;
};

export default function EditTransactionPage() {
  return  (
    <Suspense fallback={<p>Loading...</p>}>
      <EditTransactionForm />
    </Suspense>
  );
}
function EditTransactionForm() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"INCOME" | "EXPENSE" | "INVESTMENT" | "SAVINGS">("EXPENSE");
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
          setError("Failed to retrieve data");
          return;
        }

        if (!Array.isArray(transactions) || !Array.isArray(categoryData)) {
          setError("Invalid data format");
          return;
        }

        const transaction = transactions.find(
          (item: { id: number }) => item.id === Number(id)
        );

        if (!transaction) {
          setError("No transactions found");
          return;
        }

        setCategories(categoryData);
        setTitle(transaction.title);
        setAmount(String(transaction.amount));
        setType(transaction.type);
        setCategoryId(String(transaction.categoryId));
        setDate(new Date(transaction.date).toISOString().split("T")[0]);
      } catch {
        setError("Gagal mengambil data transaksi");
      }
    }

    loadData();
  }, [id]);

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
        setError(data.error || "Failed to edit transaction");
        return;
      }

      router.push("/dashboard/transactions");
      router.refresh();
    } catch {
      setError("An error occurred");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <div className="mx-auto max-w-xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <h1 className="mb-6 text-2xl font-bold">Edit Transactions</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Total (Rp)</label>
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
            <label className="mb-1 block text-sm font-medium">Type</label>
            <select
              value={type}
              onChange={(e) => {
                const nextType = e.target.value as "INCOME" | "EXPENSE" | "INVESTMENT" | "SAVINGS";
                setType(nextType);
                setCategoryId("");
              }}
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
              <option value="INVESTMENT">Investment</option>
              <option value="SAVINGS">Savings</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
             className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="">Select a category</option>
              {filteredCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Date</label>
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
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </main>
  );
}