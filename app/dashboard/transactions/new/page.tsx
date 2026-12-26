
"use client";

import { useEffect, useState } from "react";
import {
  Utensils,
  ShoppingBag,
  Car,
  Lightbulb,
  Gamepad2,
  HeartPulse,
  GraduationCap,
  House,
  Plane,
  Wallet,
  BriefcaseBusiness,
  Gift,
  TrendingUp,
  Coins,
  Bitcoin,
  Landmark,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Check,
} from "lucide-react";
import { useLanguage } from "@/app/dashboard/language-context";

type Category = {
  id: number;
  name: string;
  type: "INCOME" | "EXPENSE" | "INVESTMENT";
};

const categoryIcons = [
  { match: ["makanan", "food", "restaurant"], icon: Utensils, color: "text-orange-500 bg-orange-100 dark:bg-orange-950" },
  { match: ["belanja", "shopping", "grocery"], icon: ShoppingBag, color: "text-pink-500 bg-pink-100 dark:bg-pink-950" },
  { match: ["transport", "kendaraan"], icon: Car, color: "text-blue-500 bg-blue-100 dark:bg-blue-950" },
  { match: ["tagihan", "bills"], icon: Lightbulb, color: "text-yellow-600 bg-yellow-100 dark:bg-yellow-950" },
  { match: ["hiburan", "entertainment"], icon: Gamepad2, color: "text-purple-500 bg-purple-100 dark:bg-purple-950" },
  { match: ["kesehatan", "health"], icon: HeartPulse, color: "text-red-500 bg-red-100 dark:bg-red-950" },
  { match: ["pendidikan", "education"], icon: GraduationCap, color: "text-indigo-500 bg-indigo-100 dark:bg-indigo-950" },
  { match: ["rumah", "home"], icon: House, color: "text-teal-500 bg-teal-100 dark:bg-teal-950" },
  { match: ["liburan", "vacation", "travel"], icon: Plane, color: "text-cyan-500 bg-cyan-100 dark:bg-cyan-950" },
  { match: ["gaji", "salary"], icon: Wallet, color: "text-green-600 bg-green-100 dark:bg-green-950" },
  { match: ["bonus"], icon: Gift, color: "text-amber-600 bg-amber-100 dark:bg-amber-950" },
  { match: ["bisnis", "business"], icon: BriefcaseBusiness, color: "text-blue-600 bg-blue-100 dark:bg-blue-950" },
  { match: ["stocks", "saham"], icon: TrendingUp, color: "text-emerald-600 bg-emerald-100 dark:bg-emerald-950" },
  { match: ["gold", "emas"], icon: Coins, color: "text-yellow-600 bg-yellow-100 dark:bg-yellow-950" },
  { match: ["crypto", "bitcoin"], icon: Bitcoin, color: "text-orange-600 bg-orange-100 dark:bg-orange-950" },
  { match: ["mutual funds", "reksadana", "bonds", "obligasi"], icon: Landmark, color: "text-indigo-600 bg-indigo-100 dark:bg-indigo-950" },
];

function getCategoryIcon(name: string) {
  const normalized = name.toLowerCase();
  return categoryIcons.find((item) =>
    item.match.some((keyword) => normalized.includes(keyword))
  ) || {
    icon: Wallet,
    color: "text-gray-500 bg-gray-100 dark:bg-gray-700",
  };
}
  
export default function NewTransactionPage() {
  
  const { language } = useLanguage();
  const id = language === "id";

  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"INCOME" | "EXPENSE" | "INVESTMENT">("EXPENSE");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const months = id
    ? ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]
    : ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const weekdays = id
    ? ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"]
    : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  useEffect(() => {
    const today = new Date();
    const localDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    setDate(localDate);

    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setCategories(data);
        else setError(data.error || (id ? "Gagal mengambil kategori" : "Failed to load categories"));
      })
      .catch(() => setError(id ? "Gagal mengambil kategori" : "Failed to load categories"));
  }, [id]);

  const filteredCategories = categories.filter((category) => category.type === type);

  useEffect(() => {
    setCategoryId("");
  }, [type]);

  const selectedDate = date ? new Date(`${date}T00:00:00`) : null;
  const firstDay = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1).getDay();
  const daysInMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();

  function formatDate(value: string) {
    if (!value) return id ? "Pilih tanggal" : "Choose a date";
    return new Date(`${value}T00:00:00`).toLocaleDateString(id ? "id-ID" : "en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function selectDate(day: number) {
    const value = `${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    setDate(value);
    setCalendarOpen(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          amount: Number(amount),
          type,
          categoryId: Number(categoryId),
          date,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || (id ? "Gagal menyimpan transaksi" : "Failed to save transaction"));
        return;
      }

      setTitle("");
      setAmount("");
      setType("EXPENSE");
      setCategoryId("");
      setDate(new Date().toLocaleDateString("en-CA"));
      setSuccess(id ? "Transaksi berhasil disimpan!" : "Transaction saved successfully!");
    } catch {
      setError(id ? "Terjadi kesalahan. Coba lagi." : "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl p-4 text-gray-900 dark:text-white md:p-8">
      <div className="mb-7">
        <h1 className="text-2xl font-bold">
          {id ? "Tambah Transaksi" : "Add Transaction"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {id ? "Catat pemasukan, pengeluaran, atau investasi kamu." : "Record your income, expenses, or investments."}
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-7">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              {id ? "Judul Transaksi" : "Transaction Title"}
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder={id ? "Contoh: Makan siang" : "e.g. Lunch"}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3.5 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              {id ? "Jumlah (Rp)" : "Amount (Rp)"}
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={amount ? Number(amount).toLocaleString("id-ID") : ""}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
              required
              placeholder="0"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3.5 text-lg font-semibold outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              {id ? "Jenis Transaksi" : "Transaction Type"}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {([
                { value: "EXPENSE", label: id ? "Pengeluaran" : "Expense" },
                { value: "INCOME", label: id ? "Pemasukan" : "Income" },
                { value: "INVESTMENT", label: id ? "Investasi" : "Investment" },
              ] as const).map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setType(item.value)}
                  className={`rounded-xl border p-3 text-xs font-semibold transition md:text-sm ${
                    type === item.value
                      ? "border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-950/40"
                      : "border-gray-200 text-gray-500 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-3 block text-sm font-semibold">
              {id ? "Kategori" : "Category"}
            </label>
            {filteredCategories.length === 0 ? (
              <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-800">
                {id ? "Belum ada kategori untuk jenis ini." : "No categories available for this type."}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {filteredCategories.map((category) => {
                  const { icon: Icon, color } = getCategoryIcon(category.name);
                  const active = categoryId === String(category.id);

                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setCategoryId(String(category.id))}
                      className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                        active
                          ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500/20 dark:bg-blue-950/30"
                          : "border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:bg-gray-800"
                      }`}
                    >
                      <span className={`rounded-lg p-2 ${color}`}>
                        <Icon size={19} />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">
                        {category.name}
                      </span>
                      {active && <Check size={16} className="text-blue-600" />}
                    </button>
                  );
                })}
              </div>
            )}
            <input type="hidden" value={categoryId} required />
            {!categoryId && (
              <p className="mt-2 text-xs text-gray-400">
                {id ? "Pilih satu kategori." : "Select a category."}
              </p>
            )}
          </div>

          <div className="relative">
            <label className="mb-2 block text-sm font-semibold">
              {id ? "Tanggal Transaksi" : "Transaction Date"}
            </label>
            <button
              type="button"
              onClick={() => setCalendarOpen(!calendarOpen)}
              className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-gray-50 p-3.5 text-left transition hover:border-blue-400 dark:border-gray-700 dark:bg-gray-800"
            >
              <span className="flex items-center gap-3">
                <CalendarDays className="text-blue-500" size={20} />
                <span className="font-medium">{formatDate(date)}</span>
              </span>
              <ChevronRight size={18} className="text-gray-400" />
            </button>

            {calendarOpen && (
              <div className="absolute left-0 right-0 z-20 mt-2 rounded-2xl border border-gray-200 bg-white p-4 shadow-xl dark:border-gray-700 dark:bg-gray-900">
                <div className="mb-5 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))}
                    className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <ChevronLeft size={19} />
                  </button>
                  <span className="font-semibold">
                    {months[calendarMonth.getMonth()]} {calendarMonth.getFullYear()}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))}
                    className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <ChevronRight size={19} />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center">
                  {weekdays.map((day) => (
                    <span key={day} className="py-2 text-xs font-semibold text-gray-400">
                      {day}
                    </span>
                  ))}

                  {Array.from({ length: firstDay }).map((_, index) => (
                    <span key={`empty-${index}`} />
                  ))}

                  {Array.from({ length: daysInMonth }, (_, index) => index + 1).map((day) => {
                    const value = `${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                    const active = date === value;
                    const today = new Date();
                    const isToday =
                      today.getFullYear() === calendarMonth.getFullYear() &&
                      today.getMonth() === calendarMonth.getMonth() &&
                      today.getDate() === day;

                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => selectDate(day)}
                        className={`aspect-square rounded-xl text-sm transition ${
                          active
                            ? "bg-blue-600 font-bold text-white"
                            : isToday
                              ? "border border-blue-500 font-semibold text-blue-600"
                              : "hover:bg-gray-100 dark:hover:bg-gray-800"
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
                    const today = new Date();
                    setCalendarMonth(today);
                    selectDate(today.getDate());
                  }}
                  className="mt-4 w-full rounded-lg bg-blue-50 py-2 text-sm font-semibold text-blue-600 dark:bg-blue-950/40"
                >
                  {id ? "Pilih Hari Ini" : "Select Today"}
                </button>
              </div>
            )}
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/30">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-xl bg-green-50 p-3 text-sm text-green-600 dark:bg-green-950/30">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !categoryId || !date}
            className="w-full rounded-xl bg-blue-600 p-3.5 font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? id ? "Menyimpan..." : "Saving..."
              : id ? "Simpan Transaksi" : "Save Transaction"}
          </button>
        </form>
      </div>
    </div>
  );
}
