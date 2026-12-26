
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Trash2,
  Pencil,
  Receipt,
  Wallet,
  Filter,
  RotateCcw,
} from "lucide-react";
import T from "../translated-text";
import { useLanguage } from "../language-context";

type TransactionType = "INCOME" | "EXPENSE" | "INVESTMENT" | "SAVINGS";

type Category = {
  id: number;
  name: string;
  type: TransactionType;
};

type Transaction = {
  id: number;
  title: string;
  amount: string | number;
  type: TransactionType;
  date: string;
  category: {
    name: string;
  };
  source?: string;
  savingsType?: "DEPOSIT" | "WITHDRAWAL";
  accountName?: string;
};

const types: TransactionType[] = ["INCOME", "EXPENSE", "INVESTMENT"];
const filterTypes: TransactionType[] = [
  "INCOME",
  "EXPENSE",
  "INVESTMENT",
  "SAVINGS",
];

const typeLabel: Record<TransactionType, { id: string; en: string }> = {
  INCOME: { id: "Pemasukan", en: "Income" },
  EXPENSE: { id: "Pengeluaran", en: "Expense" },
  INVESTMENT: { id: "Investasi", en: "Investment" },
  SAVINGS: { id: "Tabungan", en: "Savings" },
};

const typeColor: Record<TransactionType, string> = {
  INCOME: "bg-green-100 text-green-700 dark:bg-green-950/50 dark:text-green-400",
  EXPENSE: "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400",
  INVESTMENT: "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400",
  SAVINGS: "bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-400",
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
  const { language } = useLanguage();
  const isId = language === "id";

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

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
      const res = await fetch("/api/transactions", {
        cache: "no-store",
      });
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
      const res = await fetch("/api/categories", {
        cache: "no-store",
      });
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

  const historyCategories = useMemo(() => {
    const relevant = transactions
      .filter((item) => filter === "ALL" || item.type === filter)
      .map((item) => item.category.name);

    return [...new Set(relevant)].sort((a, b) => a.localeCompare(b));
  }, [transactions, filter]);

  const filteredTransactions = transactions.filter((item) => {
    const query = search.toLowerCase();

    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.category.name.toLowerCase().includes(query) ||
      (item.accountName || "").toLowerCase().includes(query);

    const matchesType = filter === "ALL" || item.type === filter;

    const matchesCategory =
      categoryFilter === "ALL" ||
      item.category.name === categoryFilter;

    return matchesSearch && matchesType && matchesCategory;
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!categoryId) {
      setError(isId ? "Pilih kategori transaksi dulu." : "Please select a category.");
      return;
    }

    if (!title.trim() || Number(amount) <= 0) {
      setError(isId ? "Isi judul dan jumlah yang valid." : "Enter a valid title and amount.");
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
          title: title.trim(),
          amount: Number(amount),
          type,
          categoryId: Number(categoryId),
          date,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || (isId ? "Gagal menyimpan transaksi" : "Failed to save transaction"));
        return;
      }

      setTitle("");
      setAmount("");
      setType("EXPENSE");
      setCategoryId("");
      setDate(getToday());

      await loadTransactions();

      setSuccess(
        isId
          ? "Transaksi berhasil ditambahkan!"
          : "The transaction was successfully added!"
      );
    } catch {
      setError(isId ? "Terjadi kesalahan. Coba lagi." : "An error occurred. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (
      !confirm(
        isId
          ? "Yakin ingin menghapus transaksi ini?"
          : "Are you sure you want to delete this transaction?"
      )
    ) return;

    try {
      const res = await fetch("/api/transactions", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      if (res.ok) {
        setTransactions((prev) => prev.filter((item) => item.id !== id));
      } else {
        alert(isId ? "Gagal menghapus transaksi" : "Failed to delete transaction");
      }
    } catch {
      alert(isId ? "Terjadi kesalahan saat menghapus transaksi" : "An error occurred while deleting the transaction");
    }
  }

  function resetFilters() {
    setSearch("");
    setFilter("ALL");
    setCategoryFilter("ALL");
  }

  return (
    <main className="min-h-screen bg-gray-100 p-4 text-gray-900 dark:bg-gray-950 dark:text-white md:p-7">
      <div className="mx-auto max-w-[1600px]">
        <header className="mb-7">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            <T id="Dasbor / Transaksi" en="Dashboard / Transactions" />
          </p>
          <h1 className="mt-1 text-3xl font-bold">
            <T id="Transaksi" en="Transactions" />
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            <T
              id="Kelola pendapatan, pengeluaran, investasi, dan tabungan kamu"
              en="Manage your income, expenses, investments and savings."
            />
          </p>
        </header>

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(320px,0.8fr)]">
          {/* TRANSACTION HISTORY */}
          <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-6">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">
                  <T id="Riwayat Transaksi" en="Transaction History" />
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  <T id="Total Transaksi" en="Total Transactions" />:{" "}
                  {transactions.length}
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-950">
                <Receipt size={22} />
              </div>
            </div>

            {/* SEARCH AND FILTERS */}
            <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="relative sm:col-span-2">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder={isId ? "Cari transaksi, kategori..." : "Search transactions, categories..."}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-10 pr-3 text-gray-900 outline-none transition focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>

              <div className="relative">
                <Filter
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <select
                  value={filter}
                  onChange={(e) => {
                    setFilter(e.target.value);
                    setCategoryFilter("ALL");
                  }}
                  className="w-full appearance-none rounded-xl border border-gray-300 bg-white p-3 pl-9 text-gray-900 outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                  <option value="ALL">{isId ? "Semua Jenis" : "All Types"}</option>
                  {filterTypes.map((item) => (
                    <option key={item} value={item}>
                      {typeLabel[item][language]}
                    </option>
                  ))}
                </select>
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-900 outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                <option value="ALL">
                  {isId ? "Semua Kategori" : "All Categories"}
                </option>
                {historyCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4 flex items-center justify-between gap-2">
              <p className="text-xs text-gray-500">
                {isId ? "Menampilkan" : "Showing"}{" "}
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {filteredTransactions.length}
                </span>{" "}
                {isId ? "dari" : "of"} {transactions.length}{" "}
                {isId ? "transaksi" : "transactions"}
              </p>

              {(search || filter !== "ALL" || categoryFilter !== "ALL") && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400"
                >
                  <RotateCcw size={13} />
                  {isId ? "Reset filter" : "Reset filters"}
                </button>
              )}
            </div>

            {/* INTERNAL SCROLL TABLE */}
            {loading ? (
              <div className="flex h-64 items-center justify-center text-sm text-gray-500">
                {isId ? "Memuat transaksi..." : "Loading transactions..."}
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center text-center">
                <Receipt size={38} className="text-gray-400" />
                <p className="mt-3 font-semibold">
                  {isId ? "Tidak ada transaksi ditemukan" : "No transactions found"}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {isId
                    ? "Coba ubah pencarian atau filter kamu."
                    : "Try changing your search or filters."}
                </p>
              </div>
            ) : (
              <div className="max-h-[600px] overflow-auto rounded-xl border border-gray-200 dark:border-gray-800">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="sticky top-0 z-10 border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500 dark:border-gray-700 dark:bg-gray-800">
                    <tr>
                      <th className="px-3 py-4">{isId ? "Tanggal" : "Date"}</th>
                      <th className="px-3 py-4">{isId ? "Transaksi" : "Transaction"}</th>
                      <th className="px-3 py-4">{isId ? "Jenis" : "Type"}</th>
                      <th className="px-3 py-4">{isId ? "Jumlah" : "Amount"}</th>
                      <th className="px-3 py-4">{isId ? "Aksi" : "Action"}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredTransactions.map((item) => {
                      const isSavings = item.source === "SAVINGS";
                      const isGmail =
                        item.source === "GMAIL" ||
                        Boolean((item as Transaction & { gmailMessageId?: string }).gmailMessageId);

                      return (
                        <tr
                          key={`${item.source || "TRANSACTION"}-${item.id}`}
                          className="border-b border-gray-100 transition hover:bg-gray-50 last:border-0 dark:border-gray-800 dark:hover:bg-gray-800/50"
                        >
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                            {new Date(item.date).toLocaleDateString(
                              isId ? "id-ID" : "en-US",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </td>

                          <td className="px-3 py-4 align-middle">
                            <p className="font-semibold">{item.title}</p>

                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                              <span className="text-xs text-gray-500">
                                {item.category.name}
                                {isSavings && item.accountName
                                  ? ` • ${item.accountName}`
                                  : ""}
                              </span>

                              {!isSavings && (
                                <span
                                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                    isGmail
                                      ? "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300"
                                      : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                                  }`}
                                >
                                  {isGmail ? "Gmail" : isId ? "Manual" : "Manual"}
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="px-3 py-4 align-middle">
                            {isSavings ? (
                              <span
                                className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                                  item.savingsType === "DEPOSIT"
                                    ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400"
                                    : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400"
                                }`}
                              >
                                {item.savingsType === "DEPOSIT"
                                  ? isId ? "Setor" : "Deposit"
                                  : isId ? "Penarikan" : "Withdrawal"}
                              </span>
                            ) : (
                              <span
                                className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${typeColor[item.type]}`}
                              >
                                {typeLabel[item.type][language]}
                              </span>
                            )}
                          </td>

                          <td className="whitespace-nowrap px-3 py-4 text-sm font-semibold">
                            {formatRupiah(Number(item.amount))}
                          </td>

                          <td className="px-3 py-4">
                            {!isSavings && (
                              <div className="flex items-center gap-3">
                                <Link
                                  href={`/dashboard/transactions/${item.id}/edit`}
                                  title={isId ? "Edit" : "Edit"}
                                  className="text-blue-600 transition hover:text-blue-800"
                                >
                                  <Pencil size={17} />
                                </Link>

                                <button
                                  type="button"
                                  onClick={() => handleDelete(item.id)}
                                  title={isId ? "Hapus" : "Delete"}
                                  className="text-red-600 transition hover:text-red-800"
                                >
                                  <Trash2 size={17} />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* ADD TRANSACTION */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-6">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-3 text-blue-600 dark:bg-blue-950">
                <Wallet size={22} />
              </div>
              <div>
                <h2 className="text-xl font-bold">
                  {isId ? "Tambah Transaksi" : "Add Transaction"}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {isId
                    ? "Masukkan detail transaksi kamu"
                    : "Enter your transaction details"}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  {isId ? "Judul" : "Title"}
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder={isId ? "Contoh: Gaji, Belanja..." : "Ex: Salary, Grocery..."}
                  className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  {isId ? "Jumlah (Rp)" : "Amount (Rp)"}
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={amount ? Number(amount).toLocaleString("id-ID") : ""}
                  onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
                  required
                  placeholder="500.000"
                  className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  {isId ? "Jenis" : "Type"}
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
                      {typeLabel[item][language]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  {isId ? "Kategori" : "Category"}
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                  <option value="">
                    {isId ? "Pilih kategori" : "Choose a category"}
                  </option>
                  {filteredCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  {isId ? "Tanggal" : "Date"}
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
                {saving
                  ? isId ? "Menyimpan..." : "Saving..."
                  : isId ? "Simpan Transaksi" : "Save Transaction"}
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
