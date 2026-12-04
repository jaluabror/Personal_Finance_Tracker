
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Trash2,
  Pencil,
  Receipt,
  Wallet,
} from "lucide-react";

type TransactionType =
  | "INCOME"
  | "EXPENSE"
  | "INVESTMENT"
  | "SAVINGS";

type Category = {
  id: number;
  name: string;
  type: TransactionType;
};

type Transaction = {
  id: number;
  title: string;
  amount: string;
  type: TransactionType;
  date: string;
  category: {
    name: string;
  };
  source?: "TRANSACTION" | "SAVINGS";
  savingsType?: "DEPOSIT" | "WITHDRAWAL";
  accountName?: string;
};

const types: TransactionType[] = ["INCOME", "EXPENSE", "INVESTMENT"];
const filterTypes: TransactionType[] = ["INCOME", "EXPENSE", "INVESTMENT", "SAVINGS"];

const typeLabel: Record<TransactionType, string> = {
  INCOME: "Income",
  EXPENSE: "Expense",
  INVESTMENT: "Investment",
  SAVINGS: "Savings",
};

const typeColor: Record<TransactionType, string> = {
  INCOME: "text-green-600 bg-green-100 dark:bg-green-900/40",
  EXPENSE: "text-red-600 bg-red-100 dark:bg-red-900/40",
  INVESTMENT: "text-blue-600 bg-blue-100 dark:bg-blue-900/40",
  SAVINGS: "text-purple-600 bg-purple-100 dark:bg-purple-900/40",
};

const formatRupiah = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

const getToday = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
};

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadTransactions() {
    try {
      const res = await fetch("/api/transactions");
      const data = await res.json();

      if (res.ok && Array.isArray(data)) {
        setTransactions(data);
      }
    } catch {
      console.error("Gagal mengambil transaksi");
    } finally {
      setLoading(false);
    }
  }

  async function loadCategories() {
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();

      if (res.ok && Array.isArray(data)) {
        setCategories(data);
      } else {
        setError(data.error || "Gagal mengambil kategori");
      }
    } catch {
      setError("Gagal mengambil kategori");
    }
  }

  useEffect(() => {
    setDate(getToday());
    loadTransactions();
    loadCategories();
  }, []);

  const filteredCategories = categories.filter(
    (category) => category.type === type
  );

  const filteredTransactions = transactions.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.category.name.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "ALL" || item.type === filter;

    return matchesSearch && matchesFilter;
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!categoryId) {
      setError("Pilih kategori transaksi dulu.");
      return;
    }

    setSaving(true);

    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          amount: Number(amount),
          type,
          categoryId: Number(categoryId),
          date,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal menyimpan transaksi");
        return;
      }

      setTitle("");
      setAmount("");
      setType("EXPENSE");
      setCategoryId("");
      setDate(getToday());

      await loadTransactions();

      setSuccess("The transaction was successfully added!");
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Are you sure you want to delete this transaction?")) return;

    try {
      const res = await fetch("/api/transactions", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      if (res.ok) {
        setTransactions((prev) =>
          prev.filter((item) => item.id !== id)
        );
      } else {
        alert("Failed to delete transaction");
      }
    } catch {
      alert("An error occurred while deleting the transaction");
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 p-4 text-gray-900 dark:bg-gray-950 dark:text-white md:p-7">
      <div className="mx-auto max-w-[1600px]">
        <header className="mb-7">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Dashboard / Transactions
          </p>
          <h1 className="mt-1 text-3xl font-bold">
            Transactions
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage your income, expenses, investments and savings.
          </p>
        </header>

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(320px,0.8fr)]">

          {/* HISTORY - LEFT */}
          <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-6">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">
                  Transaction History
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {transactions.length} total transactions
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-950">
                <Receipt size={22} />
              </div>
            </div>

            <div className="mb-5 flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Search transactions..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-10 pr-3 text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-gray-300 bg-white p-3 text-gray-900 outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                <option value="ALL">All Types</option>
                  {filterTypes.map((item) => (
                    <option key={item} value={item}>
                      {typeLabel[item]}
                    </option>
                  ))}
              </select>
            </div>

            {loading ? (
              <p className="py-10 text-center text-gray-500">
                Loading transactions...
              </p>
            ) : filteredTransactions.length === 0 ? (
              <div className="py-12 text-center">
                <Receipt
                  size={38}
                  className="mx-auto text-gray-400"
                />
                <p className="mt-3 font-medium">
                  No transactions found
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Try changing your search or adding a new transaction
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="border-b border-gray-200 text-xs uppercase text-gray-500 dark:border-gray-700">
                    <tr>
                      <th className="px-3 py-4">Date</th>
                      <th className="px-3 py-4">Transaction</th>
                      <th className="px-3 py-4">Type</th>
                      <th className="px-3 py-4">Amount</th>
                      <th className="px-3 py-4">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredTransactions.map((item) => (
                      <tr
                        key={`${item.source}-${item.id}`}
                        className="border-b border-gray-100 last:border-0 dark:border-gray-800"
                      >
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          {new Date(item.date).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                       <td className="px-3 py-4 align-middle">
                          <p className="font-semibold">{item.title}</p>

                          {item.source === "SAVINGS" ? (
                            <p className="text-xs text-blue-500">
                              {item.category.name} • {item.accountName}
                            </p>
                          ) : (
                            <p className="text-xs text-gray-500">
                              {item.category.name}
                            </p>
                          )}
                        </td>

               <td className="px-3 py-4 align-middle">
  {item.source === "SAVINGS" ? (
    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
      item.savingsType === "DEPOSIT"
        ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400"
        : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400"
    }`}>
      {item.savingsType === "DEPOSIT" ? "Deposit" : "Withdrawal"}
    </span>
  ) : (
    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${typeColor[item.type]}`}>
      {typeLabel[item.type]}
    </span>
  )}
</td>

                        <td className="whitespace-nowrap px-3 py-4 text-sm font-semibold">
                          {formatRupiah(Number(item.amount))}
                        </td>

                        <td className="px-3 py-4">
                          {item.source !== "SAVINGS" && (
                            <div className="flex items-center gap-3">
                              <Link
                                href={`/dashboard/transactions/${item.id}/edit`}
                                title="Edit"
                                className="text-blue-600 hover:text-blue-800"
                              >
                                <Pencil size={17} />
                              </Link>

                              <button
                                type="button"
                                onClick={() => handleDelete(item.id)}
                                title="Delete"
                                className="text-red-600 hover:text-red-800"
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <p className="mt-4 text-sm text-gray-500">
              Showing {filteredTransactions.length} transactions
            </p>
          </section>

          {/* ADD TRANSACTION - RIGHT */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-6">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-3 text-blue-600 dark:bg-blue-950">
                <Wallet size={22} />
              </div>
              <div>
                <h2 className="text-xl font-bold">
                  Add Transaction
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Enter your transaction details
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="Ex: Salary, Grocery..."
                  className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Amount (Rp)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={
                    amount
                      ? Number(amount).toLocaleString("id-ID")
                      : ""
                  }
                  onChange={(e) =>
                    setAmount(e.target.value.replace(/\D/g, ""))
                  }
                  required
                  placeholder="500.000"
                  className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Type
                </label>
                <select
                  value={type}
                  onChange={(e) => {
                    setType(e.target.value as TransactionType);
                    setCategoryId("");
                  }}
                  className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                  {types.map((item) => (
                    <option key={item} value={item}>
                      {typeLabel[item]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Category
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                  <option value="">Choose a category</option>
                  {filteredCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/40">
                  {error}
                </p>
              )}

              {success && (
                <p className="rounded-lg bg-green-50 p-3 text-sm text-green-600 dark:bg-green-950/40">
                  {success}
                </p>
              )}

              <button
                type="submit"
                disabled={saving || categories.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 p-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                <Plus size={19} />
                {saving ? "Saving..." : "Save Transaction"}
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
