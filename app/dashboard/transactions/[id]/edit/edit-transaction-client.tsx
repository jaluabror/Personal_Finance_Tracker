"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useLanguage } from "../../../language-context";
import {
  TrendingUp, Wallet, Coins, Utensils, ShoppingBag, Car,
  Lightbulb, Gamepad2, HeartPulse, GraduationCap, House,
  Plane, BriefcaseBusiness, Gift, Bitcoin, Landmark,
  CalendarDays, ChevronDown, Check,
} from "lucide-react";

type Category = {
  id: number;
  name: string;
  type: "INCOME" | "EXPENSE" | "INVESTMENT";
};

type TransactionType = Category["type"];

const categoryIcons = [
  { keywords: ["makanan", "food"], icon: Utensils, color: "text-orange-500 bg-orange-50 dark:bg-orange-950/40" },
  { keywords: ["belanja", "shopping"], icon: ShoppingBag, color: "text-pink-500 bg-pink-50 dark:bg-pink-950/40" },
  { keywords: ["transport"], icon: Car, color: "text-blue-500 bg-blue-50 dark:bg-blue-950/40" },
  { keywords: ["tagihan", "listrik"], icon: Lightbulb, color: "text-yellow-500 bg-yellow-50 dark:bg-yellow-950/40" },
  { keywords: ["hiburan"], icon: Gamepad2, color: "text-purple-500 bg-purple-50 dark:bg-purple-950/40" },
  { keywords: ["kesehatan"], icon: HeartPulse, color: "text-red-500 bg-red-50 dark:bg-red-950/40" },
  { keywords: ["pendidikan"], icon: GraduationCap, color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40" },
  { keywords: ["rumah", "home"], icon: House, color: "text-teal-500 bg-teal-50 dark:bg-teal-950/40" },
  { keywords: ["liburan", "vacation"], icon: Plane, color: "text-cyan-500 bg-cyan-50 dark:bg-cyan-950/40" },
  { keywords: ["gaji", "salary"], icon: BriefcaseBusiness, color: "text-green-500 bg-green-50 dark:bg-green-950/40" },
  { keywords: ["bonus"], icon: Gift, color: "text-amber-500 bg-amber-50 dark:bg-amber-950/40" },
  { keywords: ["saham", "stocks"], icon: TrendingUp, color: "text-blue-500 bg-blue-50 dark:bg-blue-950/40" },
  { keywords: ["emas", "gold"], icon: Coins, color: "text-yellow-600 bg-yellow-50 dark:bg-yellow-950/40" },
  { keywords: ["crypto", "bitcoin"], icon: Bitcoin, color: "text-orange-500 bg-orange-50 dark:bg-orange-950/40" },
  { keywords: ["obligasi", "bonds"], icon: Landmark, color: "text-slate-500 bg-slate-100 dark:bg-slate-800" },
];

function getCategoryStyle(name: string) {
  return categoryIcons.find((item) =>
    item.keywords.some((keyword) => name.toLowerCase().includes(keyword))
  ) || {
    icon: Wallet,
    color: "text-gray-500 bg-gray-100 dark:bg-gray-800",
  };
}

function getToday() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60000)
    .toISOString()
    .split("T")[0];
}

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
  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date());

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

        const selectedDate = new Date(transaction.date)
          .toISOString()
          .split("T")[0];

        setDate(selectedDate);
        setCalendarMonth(new Date(`${selectedDate}T12:00:00`));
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

    if (!title.trim() || Number(amount) <= 0 || !categoryId || !date) {
      setError(idLang ? "Lengkapi semua data dengan benar" : "Please complete all fields correctly");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/transactions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: Number(id),
          title: title.trim(),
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

  const typeOptions = [
    {
      value: "INCOME" as const,
      label: idLang ? "Pemasukan" : "Income",
      icon: TrendingUp,
      color: "text-green-600",
      bg: "bg-green-50 dark:bg-green-950/40",
    },
    {
      value: "EXPENSE" as const,
      label: idLang ? "Pengeluaran" : "Expense",
      icon: Wallet,
      color: "text-red-600",
      bg: "bg-red-50 dark:bg-red-950/40",
    },
    {
      value: "INVESTMENT" as const,
      label: idLang ? "Investasi" : "Investment",
      icon: Coins,
      color: "text-blue-600",
      bg: "bg-blue-50 dark:bg-blue-950/40",
    },
  ];

  const monthNames = idLang
    ? ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]
    : ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  return (
    <main className="min-h-screen bg-gray-50 p-4 text-gray-900 dark:bg-gray-950 dark:text-gray-100 sm:p-6">
      <div className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-7">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">
            {idLang ? "Ubah Transaksi" : "Edit Transaction"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {idLang ? "Perbarui detail transaksi kamu." : "Update your transaction details."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              {idLang ? "Judul Transaksi" : "Transaction Title"}
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder={idLang ? "Contoh: Makan siang" : "Example: Lunch"}
              className="w-full rounded-2xl border border-gray-200 bg-white p-3.5 text-sm outline-none transition focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              {idLang ? "Jumlah (Rp)" : "Amount (Rp)"}
            </label>
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              placeholder="0"
              className="w-full rounded-2xl border border-gray-200 bg-white p-3.5 text-sm outline-none transition focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              {idLang ? "Jenis Transaksi" : "Transaction Type"}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {typeOptions.map((item) => {
                const active = type === item.value;
                const Icon = item.icon;

                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => {
                      setType(item.value);
                      setCategoryId("");
                    }}
                    className={`flex flex-col items-center gap-2 rounded-2xl border p-3 transition ${
                      active
                        ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500 dark:bg-blue-950/40"
                        : "border-gray-200 hover:border-blue-300 dark:border-gray-700"
                    }`}
                  >
                    <span className={`rounded-xl p-2 ${item.bg} ${item.color}`}>
                      <Icon size={20} />
                    </span>
                    <span className="text-xs font-semibold">{item.label}</span>
                    {active && <Check size={15} className="text-blue-600" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              {idLang ? "Kategori" : "Category"}
            </label>
            {filteredCategories.length === 0 ? (
              <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-800">
                {idLang ? "Belum ada kategori untuk jenis ini." : "No categories available for this type."}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {filteredCategories.map((category) => {
                  const style = getCategoryStyle(category.name);
                  const Icon = style.icon;
                  const active = categoryId === String(category.id);

                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setCategoryId(String(category.id))}
                      className={`flex items-center gap-2 rounded-2xl border p-3 text-left transition ${
                        active
                          ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500 dark:bg-blue-950/40"
                          : "border-gray-200 hover:border-blue-300 dark:border-gray-700"
                      }`}
                    >
                      <span className={`rounded-xl p-2 ${style.color}`}>
                        <Icon size={18} />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-xs font-medium">
                        {category.name}
                      </span>
                      {active && <Check size={14} className="shrink-0 text-blue-600" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              {idLang ? "Tanggal Transaksi" : "Transaction Date"}
            </label>

            <button
              type="button"
              onClick={() => setCalendarOpen(!calendarOpen)}
              className="flex w-full items-center justify-between rounded-2xl border border-gray-200 bg-white p-3.5 text-left text-sm transition hover:border-blue-400 dark:border-gray-700 dark:bg-gray-800"
            >
              <span className="flex items-center gap-3">
                <CalendarDays size={19} className="text-blue-500" />
                {date
                  ? new Date(`${date}T12:00:00`).toLocaleDateString(
                      idLang ? "id-ID" : "en-US",
                      { day: "numeric", month: "long", year: "numeric" }
                    )
                  : idLang ? "Pilih tanggal" : "Select date"}
              </span>
              <ChevronDown size={18} className={`transition-transform ${calendarOpen ? "rotate-180" : ""}`} />
            </button>

            {calendarOpen && (
              <div className="mt-3 rounded-2xl border border-gray-200 p-4 dark:border-gray-700">
                <div className="mb-4 grid grid-cols-2 gap-2">
                  <select
                    value={calendarMonth.getMonth()}
                    onChange={(e) => setCalendarMonth(new Date(calendarMonth.getFullYear(), Number(e.target.value), 1))}
                    className="rounded-xl border border-gray-200 bg-white p-2.5 text-sm dark:border-gray-700 dark:bg-gray-800"
                  >
                    {monthNames.map((month, index) => (
                      <option key={month} value={index}>{month}</option>
                    ))}
                  </select>

                  <select
                    value={calendarMonth.getFullYear()}
                    onChange={(e) => setCalendarMonth(new Date(Number(e.target.value), calendarMonth.getMonth(), 1))}
                    className="rounded-xl border border-gray-200 bg-white p-2.5 text-sm dark:border-gray-700 dark:bg-gray-800"
                  >
                    {Array.from({ length: 31 }, (_, i) => new Date().getFullYear() - 20 + i).map((year) => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-xs text-gray-500">
                  {(idLang ? ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"] : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]).map((day) => (
                    <span key={day} className="py-2">{day}</span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1).getDay() }).map((_, i) => (
                    <span key={`empty-${i}`} />
                  ))}

                  {Array.from({ length: new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate() }).map((_, i) => {
                    const day = i + 1;
                    const value = `${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => {
                          setDate(value);
                          setCalendarOpen(false);
                        }}
                        className={`rounded-xl py-2 text-sm transition ${
                          date === value
                            ? "bg-blue-600 text-white"
                            : "hover:bg-blue-50 dark:hover:bg-gray-800"
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setDate(getToday());
                    setCalendarOpen(false);
                    setCalendarMonth(new Date());
                  }}
                  className="mt-3 w-full rounded-xl bg-gray-100 py-2.5 text-sm font-medium text-blue-600 dark:bg-gray-800"
                >
                  {idLang ? "Pilih Hari Ini" : "Select Today"}
                </button>
              </div>
            )}
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/30">
              {error}
            </p>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="w-1/3 rounded-2xl border border-gray-200 p-3.5 text-sm font-semibold transition hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
            >
              {idLang ? "Batal" : "Cancel"}
            </button>

            <button
              type="submit"
              disabled={loading || !date || !categoryId}
              className="flex-1 rounded-2xl bg-blue-600 p-3.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              {loading
                ? idLang ? "Menyimpan..." : "Saving..."
                : idLang ? "Simpan Perubahan" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}