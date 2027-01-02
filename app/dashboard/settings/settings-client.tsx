"use client";

import { useEffect, useState } from "react";
import { Mail, RefreshCw, Unplug, Languages } from "lucide-react";
import { useLanguage } from "@/app/dashboard/language-context";

type GmailConnection = {
  id: string;
  email: string;
  createdAt: string;
};
function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="h-6 w-6">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.96 46.98 31.8 46.98 24.55z"/>
      <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56l7.98-6.19z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.45-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    </svg>
  );
}

export default function SettingsClient() {
  const { language, setLanguage } = useLanguage();

  const [pendingLanguage, setPendingLanguage] = useState<"id" | "en" | null>(null);

const text = {
  id: {
    title: "Pengaturan",
    description: "Kelola integrasi dan koneksi akun kamu",
    gmail: "Integrasi Gmail",
    gmailDesc: "Hubungkan Gmail untuk membaca notifikasi transaksi dan menambahkan transaksi",
    checking: "Memeriksa koneksi Gmail...",
    scan: "Scan Email",
    scanning: "Sedang Scan...",
    refresh: "Refresh Status",
    notConnected: "Belum ada akun Gmail yang terhubung",
    connect: "Hubungkan Gmail",
    disconnect: "Yakin ingin memutuskan koneksi Gmail?",
    connected: "Gmail berhasil terhubung!",
    disconnected: "Gmail berhasil diputuskan.",
    scanFailed: "Gagal Scan Gmail",
    loadFailed: "Gagal memuat status Gmail",
    somethingWrong: "Terjadi kesalahan",
    scanDone: (scanned: number, saved: number) =>
      `Scan selesai! ${scanned} email diperiksa, ${saved} transaksi masuk Pending`,
    scanError: "Scan gagal",
  },
  en: {
    title: "Settings",
    description: "Manage your integrations and account connections",
    gmail: "Gmail Integration",
    gmailDesc: "Connect Gmail to read transaction notifications and add transactions",
    checking: "Checking Gmail connection...",
    scan: "Scan Emails",
    scanning: "Scanning...",
    refresh: "Refresh Status",
    notConnected: "No Gmail account connected",
    connect: "Connect Gmail",
    disconnect: "Are you sure you want to disconnect Gmail?",
    connected: "Gmail connected successfully!",
    disconnected: "Gmail disconnected successfully.",
    scanFailed: "Failed to scan Gmail",
    loadFailed: "Failed to load Gmail status",
    somethingWrong: "Something went wrong",
    scanDone: (scanned: number, saved: number) =>
      `Scan complete! ${scanned} emails checked, ${saved} transactions added to Pending`,
    scanError: "Scan failed",
  },
};

const t = text[language];
  const [connections, setConnections] = useState<GmailConnection[]>([]);
  const [loading, setLoading] = useState(true);
  const [disconnecting, setDisconnecting] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [message, setMessage] = useState("");

  async function loadStatus() {
  try {
    const response = await fetch("/api/gmail/status");
    const data = await response.json();

    if (!response.ok) throw new Error(t.loadFailed);

    setConnections(data);
  } catch {
    setMessage(t.somethingWrong);
  } finally {
    setLoading(false);
  }
}

  useEffect(() => {
    loadStatus();

    const params = new URLSearchParams(window.location.search);
    const status = params.get("gmail");

    if (status) {
  setMessage(
    status === "connected"
      ? t.connected
      : `Gmail connection status: ${status}`
  );
  window.history.replaceState({}, "", window.location.pathname);
}
  }, []);

  async function disconnectGmail() {
    if (!window.confirm(t.disconnect)) return;

    setConnections([]);
    setMessage(t.disconnected);

    try {
      const response = await fetch("/api/gmail/disconnect", {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Failed to disconnect Gmail");

      setConnections([]);
      setMessage("Gmail berhasil diputuskan.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setDisconnecting(false);
    }
  }
async function scanGmail() {
  setScanning(true);
  setMessage("");

  try {
    const response = await fetch("/api/gmail/scan", {
      method: "GET",
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `HTTP ${response.status}`);
    }

    setMessage(
      `Scan selesai! ${data.scanned} diperiksa, ${data.saved} tersimpan, ${data.skipped} dilewati, ${data.duplicates} duplikat.`
    );
  } catch (error) {
    setMessage(
      error instanceof Error ? error.message : "Scan gagal"
    );
  } finally {
    setScanning(false);
  }
}
  return (
  <div className="min-h-screen space-y-8 bg-gray-50 p-4 text-gray-900 dark:bg-gray-950 dark:text-white md:p-8">
    {/* Header */}
    <div>
      <h1 className="text-2xl font-bold">{t.title}</h1>
      <p className="mt-1 text-sm text-gray-500">{t.description}</p>
    </div>

    <div className="max-w-3xl space-y-7">

      {/* Preferences */}
      <section className="space-y-3">
        <h2 className="px-1 text-sm font-semibold uppercase tracking-wider text-gray-500">
          {language === "id" ? "Preferensi" : "Preferences"}
        </h2>

        <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <div className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-950/40">
                <Languages size={22} />
              </div>

              <div>
                <h3 className="font-semibold">
                  {language === "id" ? "Bahasa" : "Language"}
                </h3>
                <p className="text-sm text-gray-500">
                  {language === "id"
                    ? "Pilih bahasa aplikasi"
                    : "Choose your preferred language"}
                </p>
              </div>
            </div>

            <div className="flex rounded-xl bg-gray-100 p-1 dark:bg-gray-800">
              <button
                onClick={() => setPendingLanguage("id")}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  language === "id"
                    ? "bg-white text-blue-600 shadow-sm dark:bg-gray-700"
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                ID
              </button>

              <button
                onClick={() => setPendingLanguage("en")}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  language === "en"
                    ? "bg-white text-blue-600 shadow-sm dark:bg-gray-700"
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                EN
              </button>
              {pendingLanguage && pendingLanguage !== language && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
    <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/40">
        <Languages size={24} />
      </div>

      <h3 className="text-lg font-bold">
        {language === "id" ? "Ganti Bahasa?" : "Change Language?"}
      </h3>

      <p className="mt-2 text-sm text-gray-500">
        {language === "id"
          ? `Yakin ingin mengganti bahasa aplikasi ke ${pendingLanguage === "id" ? "Bahasa Indonesia" : "English"}?`
          : `Are you sure you want to change the application language to ${pendingLanguage === "id" ? "Bahasa Indonesia" : "English"}?`}
      </p>

      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={() => setPendingLanguage(null)}
          className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
        >
          {language === "id" ? "Batal" : "Cancel"}
        </button>

        <button
          onClick={() => {
            setLanguage(pendingLanguage);
            setPendingLanguage(null);
          }}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          {language === "id" ? "Ya, Ganti" : "Yes, Change"}
        </button>
      </div>
    </div>
  </div>
)}
            </div>
          </div>
        </div>
      </section>

      {/* Integrations */}
      <section className="space-y-3">
        <h2 className="px-1 text-sm font-semibold uppercase tracking-wider text-gray-500">
          {language === "id" ? "Integrasi" : "Integrations"}
        </h2>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-800">
              <GoogleLogo />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="font-semibold">{t.gmail}</h3>
              <p className="mt-1 text-sm text-gray-500">
                {t.gmailDesc}
              </p>

              {connections.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  <span className="text-sm font-medium">
                    {connections[0].email}
                  </span>
                  <span className="text-xs text-green-600">
                    {language === "id" ? "Terhubung" : "Connected"}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="my-5 border-t border-gray-200 dark:border-gray-800" />

          {loading ? (
            <p className="text-sm text-gray-500">{t.checking}</p>
          ) : connections.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              <button
                onClick={scanGmail}
                disabled={scanning}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Mail size={16} />
                {scanning ? t.scanning : t.scan}
              </button>

              <button
                onClick={loadStatus}
                className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <RefreshCw size={15} />
                {t.refresh}
              </button>

              <button
                onClick={disconnectGmail}
                disabled={disconnecting}
                className="flex items-center gap-2 rounded-xl border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-950/30"
              >
                <Unplug size={16} />
                {language === "id" ? "Putuskan Gmail" : "Disconnect Gmail"}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-gray-500">{t.notConnected}</p>
              <a
                href="/api/gmail/connect"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <GoogleLogo />
                {t.connect}
              </a>
            </div>
          )}

          {message && (
            <p className="mt-5 rounded-xl bg-blue-50 p-3 text-sm text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
              {message}
            </p>
          )}
        </div>
      </section>
    </div>
  </div>
);
}