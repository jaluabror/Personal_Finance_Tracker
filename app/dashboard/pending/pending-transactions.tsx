"use client";

import { useState } from "react";
import {
  Check,
  X,
  Mail,
  RefreshCw,
  ArrowDownLeft,
  ArrowUpRight,
  Inbox,
  ChevronRight,
} from "lucide-react";
import T from "@/app/dashboard/translated-text";
import { useLanguage } from "@/app/dashboard/language-context";

type PendingTransaction = {
  id: string;
  sender: string;
  merchant: string;
  amount: number | null;
  type: string | null;
  date: string | null;
};

export default function PendingTransactions({
  initialTransactions,
}: {
  initialTransactions: PendingTransaction[];
}) {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [selectedId, setSelectedId] = useState(
    initialTransactions[0]?.id ?? ""
  );
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const selected = transactions.find((item) => item.id === selectedId);

  const formatRupiah = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);

  function formatDate(date: string | null) {
  if (!date) {
    return language === "id"
      ? "Tanggal tidak tersedia"
      : "Date unavailable";
  }

  return new Date(date).toLocaleString(
    language === "id" ? "id-ID" : "en-US",
    {
      dateStyle: "long",
      timeStyle: "short",
    }
  );
}
  const { language } = useLanguage();

  async function handleAction(id: string, action: "approve" | "reject") {
    setLoadingId(id);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`/api/gmail/pending/${id}/${action}`, {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Aksi gagal");
      }

      setTransactions((current) => {
        const updated = current.filter((item) => item.id !== id);
        setSelectedId((currentSelected) =>
          currentSelected === id ? updated[0]?.id ?? "" : currentSelected
        );
        return updated;
      });

      setMessage(
        action === "approve"
          ? "Transaksi berhasil disetujui"
          : "Transaksi berhasil ditolak"
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoadingId(null);
    }
  }
  
  function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="h-10 w-10">
  <path fill="#4285F4" d="M5 12v25h7V18z"/>
  <path fill="#34A853" d="M36 18v19h7V12z"/>
  <path fill="#EA4335" d="M5 12l19 15 19-15-5-5-14 12L10 7z"/>
  <path fill="#C5221F" d="M5 12l7 6v-6z"/>
  <path fill="#FBBC04" d="M36 18l7-6v25h-7z"/>
</svg>
  );
}

  return (
    <main className="min-h-screen bg-[#f5f7fb] p-3 text-gray-900 dark:bg-gray-950 dark:text-white md:p-6">
      <div className="mx-auto max-w-[1500px] space-y-5">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <span><T id="Dashboard" en="Dashboard" /></span>
              <ChevronRight size={14} />
              <span className="text-blue-600">
                <T id="Review Transaksi" en="Transaction Review" />
              </span>
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
              <T id="Review Transaksi" en="Transaction Review" />
            </h1>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              <T
                id="Periksa transaksi Gmail sebelum masuk ke laporan keuangan"
                en="Review Gmail transactions before they appear in your financial reports"
              />
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
            <div className="rounded-xl bg-blue-50 p-2 text-blue-600 dark:bg-blue-950">
              <Inbox size={20} />
            </div>
            <div>
              <p className="text-xs text-gray-500">
                <T id="Menunggu" en="Pending" />
              </p>
              <p className="text-lg font-bold tabular-nums">
                {transactions.length}
              </p>
            </div>
          </div>
        </header>

        {/* Feedback */}
        {message && (
          <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-400">
            {message === "Transaksi berhasil disetujui" ? (
              <T id="Transaksi berhasil disetujui" en="Transaction approved successfully" />
            ) : (
              <T id="Transaksi berhasil ditolak" en="Transaction rejected successfully" />
            )}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
            {error}
          </div>
        )}

        {/* Split View */}
        <section className="grid min-h-[650px] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 lg:grid-cols-[360px_minmax(0,1fr)]">
          {/* Left: Transaction List */}
          <aside className="border-b border-gray-200 dark:border-gray-800 lg:border-b-0 lg:border-r">
            <div className="border-b border-gray-100 p-4 dark:border-gray-800">
              <div className="flex items-center justify-between">
                <h2 className="font-bold">
                  <T id="Kotak Masuk" en="Inbox" />
                </h2>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                  {transactions.length} <T id="item" en="items" />
                </span>
              </div>
              <p className="mt-1 text-xs text-gray-400">
                <T
                  id="Pilih transaksi untuk melihat detail"
                  en="Select a transaction to view its details"
                />
              </p>
            </div>

            {transactions.length === 0 ? (
              <div className="p-8 text-center">
                <Check size={30} className="mx-auto text-green-500" />
                <p className="mt-3 text-sm font-semibold">
                  <T id="Kotak Masuk Kosong" en="Inbox Is Empty" />
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  <T
                    id="Semua transaksi sudah diproses"
                    en="All transactions have been processed"
                  />
                </p>
              </div>
            ) : (
              <div className="max-h-[650px] overflow-y-auto">
                {transactions.map((item) => {
                  const active = selectedId === item.id;
                  const income = item.type === "INCOME";

                  return (
                    <button
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      className={`w-full border-b border-gray-100 p-4 text-left transition dark:border-gray-800 ${
                        active
                          ? "bg-blue-50/80 dark:bg-blue-950/30"
                          : "hover:bg-gray-50 dark:hover:bg-gray-800/60"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            income
                              ? "bg-green-100 text-green-600 dark:bg-green-950"
                              : "bg-red-100 text-red-600 dark:bg-red-950"
                          }`}
                        >
                          {income ? (
                            <ArrowDownLeft size={20} />
                          ) : (
                            <ArrowUpRight size={20} />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-semibold">
                              {item.merchant !== "Unknown"
                                ? item.merchant
                                : item.sender}
                            </p>
                            <span className="h-2 w-2 shrink-0 rounded-full bg-orange-500" />
                          </div>

                          <p className="mt-1 truncate text-xs text-gray-500">
                            {item.sender}
                          </p>

                          <div className="mt-2 flex items-center justify-between gap-2">
                            <p className="text-xs text-gray-400">
                              {item.date
                                ? new Date(item.date).toLocaleDateString("id-ID")
                                : "-"}
                            </p>
                            <p className="truncate text-xs font-bold">
                              {item.amount !== null
                                ? formatRupiah(item.amount)
                                : <T id="Nominal Kosong" en="No Amount" />}
                            </p>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </aside>

          {/* Right: Detail */}
          <div className="flex min-w-0 flex-col">
            {selected ? (
              <>
                <div className="flex items-center justify-between border-b border-gray-100 p-5 dark:border-gray-800 md:p-7">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                      <T id="Detail Transaksi" en="Transaction Details" />
                    </p>
                    <h2 className="mt-1 text-lg font-bold">
                      <T id="Informasi Transaksi" en="Transaction Information" />
                    </h2>
                  </div>

                  <span className="rounded-full bg-orange-100 px-3 py-1.5 text-xs font-semibold text-orange-700 dark:bg-orange-950 dark:text-orange-400">
                    <T id="Menunggu Review" en="Awaiting Review" />
                  </span>
                </div>

                <div className="flex-1 p-5 md:p-8">
                  <div className="mx-auto max-w-2xl space-y-8">
                    <div className="text-center">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950">
                        <GoogleLogo />
                      </div>

                      <p className="mt-5 text-sm text-gray-500">
                        {selected.merchant !== "Unknown"
                          ? selected.merchant
                          : selected.sender}
                      </p>

                      <h3 className="mt-2 break-words text-3xl font-bold tracking-tight md:text-4xl">
                        {selected.amount !== null
                          ? formatRupiah(selected.amount)
                          : <T id="Nominal Tidak Tersedia" en="Amount Unavailable" />}
                      </h3>

                      <span
                        className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                          selected.type === "INCOME"
                            ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400"
                            : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400"
                        }`}
                      >
                        {selected.type === "INCOME" ? (
                          <T id="Pemasukan" en="Income" />
                        ) : selected.type === "EXPENSE" ? (
                          <T id="Pengeluaran" en="Expense" />
                        ) : (
                          selected.type || "Unknown Type"
                        )}
                      </span>
                    </div>

                    <div className="rounded-2xl border border-gray-200 dark:border-gray-800">
                      {[
                        ["Merchant", selected.merchant],
                        ["Pengirim Email", selected.sender],
                        ["Tipe Transaksi", selected.type || "Unknown"],
                        ["Tanggal Transaksi", formatDate(selected.date)],
                        ["Sumber", "Gmail Integration"],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="flex flex-wrap justify-between gap-2 border-b border-gray-100 p-4 last:border-0 dark:border-gray-800"
                        >
                          <span className="text-sm text-gray-500">
                            {label === "Merchant" ? <T id="Merchant" en="Merchant" /> :
                             label === "Pengirim Email" ? <T id="Pengirim Email" en="Email Sender" /> :
                             label === "Tipe Transaksi" ? <T id="Tipe Transaksi" en="Transaction Type" /> :
                             label === "Tanggal Transaksi" ? <T id="Tanggal Transaksi" en="Transaction Date" /> :
                             <T id="Sumber" en="Source" />}
                          </span>
                          <span className="max-w-[65%] break-words text-right text-sm font-semibold">
                            {value === "Unknown" ? <T id="Tidak Diketahui" en="Unknown" /> : value}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl bg-blue-50 p-4 text-sm leading-relaxed text-blue-700 dark:bg-blue-950/30 dark:text-blue-300">
                      <T
                        id="Pastikan nominal, merchant, dan tipe transaksi sudah benar sebelum menyetujui transaksi ini"
                        en="Make sure the amount, merchant, and transaction type are correct before approving this transaction"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-100 p-5 dark:border-gray-800 md:px-8">
                  <div className="mx-auto flex max-w-2xl flex-wrap justify-end gap-3">
                    <button
                      onClick={() => handleAction(selected.id, "reject")}
                      disabled={loadingId !== null}
                      className="flex items-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950"
                    >
                      <X size={17} />
                      <T id="Tolak" en="Reject" />
                    </button>

                    <button
                      onClick={() => handleAction(selected.id, "approve")}
                      disabled={loadingId !== null}
                      className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                    >
                      {loadingId === selected.id ? (
                        <RefreshCw size={17} className="animate-spin" />
                      ) : (
                        <Check size={17} />
                      )}
                      {loadingId === selected.id ? (
                        <T id="Memproses..." en="Processing..." />
                      ) : (
                        <T id="Setujui Transaksi" en="Approve Transaction" />
                      )}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                <div className="rounded-2xl bg-gray-100 p-5 text-gray-400 dark:bg-gray-800">
                  <Inbox size={34} />
                </div>
                <h2 className="mt-4 font-bold">
                  <T id="Tidak Ada Transaksi Pending" en="No Pending Transactions" />
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  <T
                    id="Semua transaksi sudah selesai direview"
                    en="All transactions have been reviewed"
                  />
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}