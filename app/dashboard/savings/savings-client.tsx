
"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  ArrowDownToLine,
  ArrowUpFromLine,
  Wallet,
  History,
  X,
  HandCoins,
  Trash2,
} from "lucide-react";
import { useLanguage } from "../language-context";

type SavingsAccount = {
  id: number;
  name: string;
  balance: number;
  totalDeposit: number;
  totalWithdrawal: number;
};

type SavingsEntry = {
  id: number;
  title: string;
  amount: number | string;
  type: "DEPOSIT" | "WITHDRAWAL";
  date: string;
};

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export default function SavingsClient() {
  const { language } = useLanguage();
  const idLang = language === "id";

  const [accounts, setAccounts] = useState<SavingsAccount[]>([]);
  const [entries, setEntries] = useState<SavingsEntry[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAccountForm, setShowAccountForm] = useState(false);

  const [accountName, setAccountName] = useState("");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"DEPOSIT" | "WITHDRAWAL">("DEPOSIT");
  const [message, setMessage] = useState("");

  const selectedAccount = accounts.find(
    (account) => account.id === selectedId
  );

  async function loadAccounts() {
    const response = await fetch("/api/savings");
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || (idLang ? "Gagal mengambil data tabungan" : "Failed to load savings data"));
    }

    setAccounts(data);

    if (
      data.length > 0 &&
      !data.some((account: SavingsAccount) => account.id === selectedId)
    ) {
      setSelectedId(data[0].id);
    }

    if (data.length === 0) {
      setSelectedId(null);
      setEntries([]);
    }
  }

  async function loadEntries(id: number) {
    const response = await fetch(`/api/savings/${id}/entries`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || (idLang ? "Gagal mengambil riwayat" : "Failed to load history"));
    }

    setEntries(data);
  }

  useEffect(() => {
    loadAccounts()
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedId === null) {
      setEntries([]);
      return;
    }

    loadEntries(selectedId).catch((error) => setMessage(error.message));
  }, [selectedId]);

  async function createAccount(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/savings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: accountName }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || (idLang ? "Gagal membuat rekening" : "Failed to create account"));
      }

      await loadAccounts();
      setSelectedId(data.id);
      setAccountName("");
      setShowAccountForm(false);
      setMessage(idLang ? "Rekening tabungan berhasil dibuat." : "Savings account created successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : (idLang ? "Terjadi kesalahan" : "An error occurred"));
    } finally {
      setSaving(false);
    }
  }

  async function deleteAccount(id: number) {
    const confirmed = window.confirm(
      idLang
        ? "Yakin ingin menghapus rekening ini beserta seluruh riwayatnya?"
        : "Are you sure you want to delete this account and all its history?"
    );

    if (!confirmed) return;

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(`/api/savings/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || (idLang ? "Gagal menghapus rekening" : "Failed to delete account"));
      }

      await loadAccounts();
      setMessage(idLang ? "Rekening berhasil dihapus." : "Account deleted successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : (idLang ? "Terjadi kesalahan" : "An error occurred"));
    } finally {
      setSaving(false);
    }
  }

  async function createEntry(e: React.FormEvent) {
    e.preventDefault();

    if (!selectedId) return;

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(`/api/savings/${selectedId}/entries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          amount: Number(amount),
          type,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || (idLang ? "Transaksi gagal" : "Transaction failed"));
      }

      await Promise.all([
        loadAccounts(),
        loadEntries(selectedId),
      ]);

      setTitle("");
      setAmount("");

      setMessage(
        type === "DEPOSIT"
          ? idLang ? "Setoran berhasil disimpan." : "Deposit saved successfully."
          : idLang ? "Penarikan berhasil disimpan." : "Withdrawal saved successfully."
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : (idLang ? "Terjadi kesalahan" : "An error occurred"));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-8 text-gray-500">
        {idLang ? "Memuat data tabungan..." : "Loading savings data..."}
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 text-gray-900 dark:bg-gray-950 dark:text-white md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            {idLang ? "Tabungan" : "Savings"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {idLang ? "Kelola rekening dan saldo tabungan kamu" : "Manage your accounts and savings balances"}
          </p>
        </div>

        <button
          onClick={() => setShowAccountForm(!showAccountForm)}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          {idLang ? "Tambah Rekening" : "Add Account"}
        </button>
      </div>

      {message && (
        <div className="flex items-center justify-between rounded-xl bg-blue-50 p-4 text-sm text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
          {message}
          <button onClick={() => setMessage("")}>
            <X size={18} />
          </button>
        </div>
      )}

      {showAccountForm && (
        <form
          onSubmit={createAccount}
          className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="font-semibold">
            {idLang ? "Rekening Tabungan Baru" : "New Savings Account"}
          </h2>

          <input
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            placeholder={idLang ? "Contoh: Tabungan Liburan" : "Example: Vacation Savings"}
            maxLength={100}
            required
            className="w-full rounded-xl border border-gray-200 bg-transparent px-4 py-3 outline-none focus:border-blue-500 dark:border-gray-700"
          />

          <div className="flex gap-2">
            <button
              disabled={saving}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-white disabled:opacity-50"
            >
              {saving ? (idLang ? "Menyimpan..." : "Saving...") : (idLang ? "Simpan Rekening" : "Save Account")}
            </button>

            <button
              type="button"
              onClick={() => setShowAccountForm(false)}
              className="rounded-xl bg-gray-100 px-5 py-2.5 dark:bg-gray-800"
            >
              {idLang ? "Batal" : "Cancel"}
            </button>
          </div>
        </form>
      )}

      {accounts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
          <HandCoins className="mx-auto mb-3 text-blue-500" size={42} />
          <h2 className="font-semibold">
            {idLang ? "Belum ada rekening tabungan" : "No savings accounts yet"}
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            {idLang ? "Buat rekening pertama untuk mulai menabung" : "Create your first account to start saving"}
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {accounts.map((account) => (
              <div
                key={account.id}
                className={`rounded-2xl border p-5 transition ${
                  selectedId === account.id
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30"
                    : "border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    onClick={() => setSelectedId(account.id)}
                    className="flex-1 text-left"
                  >
                    <div className="mb-4 flex items-center gap-3">
                      <div className="rounded-xl bg-blue-100 p-3 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400">
                        <Wallet size={22} />
                      </div>
                      <span className="font-semibold">{account.name}</span>
                    </div>

                    <p className="text-sm text-gray-500">
                      {idLang ? "Saldo Saat Ini" : "Current Balance"}
                    </p>
                    <p className="mt-1 text-xl font-bold">
                      {formatRupiah(Number(account.balance))}
                    </p>
                  </button>

                  <button
                    onClick={() => deleteAccount(account.id)}
                    disabled={saving}
                    title={idLang ? "Hapus rekening" : "Delete account"}
                    className="rounded-lg p-2 text-red-500 transition hover:bg-red-100 disabled:opacity-50 dark:hover:bg-red-950/40"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {selectedAccount && (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-white p-5 dark:bg-gray-900">
                  <p className="text-sm text-gray-500">
                    {idLang ? "Saldo" : "Balance"}
                  </p>
                  <p className="mt-2 text-xl font-bold">
                    {formatRupiah(Number(selectedAccount.balance))}
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-5 dark:bg-gray-900">
                  <p className="text-sm text-gray-500">
                    {idLang ? "Total Setoran" : "Total Deposit"}
                  </p>
                  <p className="mt-2 text-xl font-bold text-green-500">
                    {formatRupiah(Number(selectedAccount.totalDeposit))}
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-5 dark:bg-gray-900">
                  <p className="text-sm text-gray-500">
                    {idLang ? "Total Penarikan" : "Total Withdrawal"}
                  </p>
                  <p className="mt-2 text-xl font-bold text-red-500">
                    {formatRupiah(Number(selectedAccount.totalWithdrawal))}
                  </p>
                </div>
              </div>

              <form
                onSubmit={createEntry}
                className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
              >
                <h2 className="font-semibold">
                  {idLang ? "Transaksi Tabungan" : "Savings Account Transactions"}
                </h2>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setType("DEPOSIT")}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-xl p-3 ${
                      type === "DEPOSIT"
                        ? "bg-green-600 text-white"
                        : "bg-gray-100 dark:bg-gray-800"
                    }`}
                  >
                    <ArrowDownToLine size={18} />
                    {idLang ? "Setor" : "Deposit"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setType("WITHDRAWAL")}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-xl p-3 ${
                      type === "WITHDRAWAL"
                        ? "bg-red-600 text-white"
                        : "bg-gray-100 dark:bg-gray-800"
                    }`}
                  >
                    <ArrowUpFromLine size={18} />
                    {idLang ? "Tarik" : "Withdrawal"}
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={idLang ? "Keterangan transaksi" : "Transaction description"}
                    maxLength={100}
                    required
                    className="rounded-xl border border-gray-200 bg-transparent px-4 py-3 outline-none focus:border-blue-500 dark:border-gray-700"
                  />

                  <input
                    type="text"
                    inputMode="numeric"
                    value={amount ? Number(amount).toLocaleString("id-ID") : ""}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/\D/g, "");
                      setAmount(raw);
                    }}
                    placeholder={idLang ? "Jumlah (Rp)" : "Amount (Rp)"}
                    required
                    className="rounded-xl border border-gray-200 bg-transparent px-4 py-3 outline-none focus:border-blue-500 dark:border-gray-700"
                  />
                </div>

                <button
                  disabled={saving}
                  className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving
                    ? (idLang ? "Memproses..." : "Processing...")
                    : (idLang ? "Simpan Transaksi" : "Save Transaction")}
                </button>
              </form>

              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
                <div className="flex items-center gap-2 border-b border-gray-200 p-5 dark:border-gray-800">
                  <History size={20} />
                  <h2 className="font-semibold">
                    {idLang ? "Riwayat Transaksi" : "Transaction History"}
                  </h2>
                </div>

                {entries.length === 0 ? (
                  <p className="p-8 text-center text-sm text-gray-500">
                    {idLang ? "Belum ada transaksi di rekening ini" : "There are no transactions on this account yet"}
                  </p>
                ) : (
                  <div className="divide-y divide-gray-100 dark:divide-gray-800">
                    {entries.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex flex-wrap items-center justify-between gap-3 p-5"
                      >
                        <div>
                          <p className="font-medium">{entry.title}</p>
                          <p className="mt-1 text-xs text-gray-500">
                            {new Date(entry.date).toLocaleDateString(
                              idLang ? "id-ID" : "en-US",
                              {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              }
                            )}
                          </p>
                        </div>

                        <p
                          className={`font-semibold ${
                            entry.type === "DEPOSIT"
                              ? "text-green-500"
                              : "text-red-500"
                          }`}
                        >
                          {entry.type === "DEPOSIT" ? "+" : "-"}
                          {formatRupiah(Number(entry.amount))}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
