
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, ArrowUpRight } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();

  const [language, setLanguage] = useState<"id" | "en">("id");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"register" | "verify">("register");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("app-language");
    if (saved === "id" || saved === "en") setLanguage(saved);
  }, []);

  function changeLanguage() {
    const next = language === "id" ? "en" : "id";
    setLanguage(next);
    localStorage.setItem("app-language", next);
  }

  const idLang = language === "id";

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error ||
            (idLang ? "Gagal mengirim kode OTP" : "Failed to send OTP")
        );
        return;
      }

      setStep("verify");
      setMessage(
        idLang
          ? "Kode OTP sudah dikirim ke email kamu"
          : "The OTP code has been sent to your email"
      );
    } catch {
      setError(
        idLang
          ? "Terjadi kesalahan. Coba lagi."
          : "An error occurred. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/register/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error ||
            (idLang ? "Verifikasi gagal" : "Verification failed")
        );
        return;
      }

      router.push("/login?verified=true");
    } catch {
      setError(
        idLang
          ? "Terjadi kesalahan. Coba lagi."
          : "An error occurred. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f1f5f9] p-4 text-slate-900 dark:bg-[#090e19] dark:text-slate-100 md:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-xl dark:border-slate-800 dark:bg-[#111827] lg:grid-cols-2">

        {/* LEFT PANEL */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#172554] p-12 text-white lg:flex">
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-blue-300/10" />
          <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full border border-blue-300/10" />

          <div className="relative z-10">
            <h1 className="text-3xl font-bold tracking-[0.08em] sm:text-4xl">
              PERSONAL FINANCE
            </h1>

            <h2 className="mt-8 max-w-md text-5xl font-bold leading-tight tracking-tight">
              {idLang
                ? "Mulai kelola keuanganmu"
                : "Start managing your money"}
            </h2>

            <p className="mt-5 max-w-sm leading-7 text-blue-100/70">
              {idLang
                ? "Catat pemasukan, pengeluaran, tabungan, dan investasi dalam satu tempat"
                : "Keep track of your income, expenses, savings, and investments in one place"}
            </p>
          </div>
        </section>

        {/* RIGHT PANEL */}
        <section className="flex items-center justify-center bg-[#f8fafc] p-6 dark:bg-[#0f172a] sm:p-12">
          <div className="w-full max-w-md">
            <div className="mb-10 flex justify-end">
              <button
                type="button"
                onClick={changeLanguage}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {idLang ? "ID" : "EN"}
              </button>
            </div>

            <div className="mb-8">

              <h1 className="text-3xl font-bold tracking-tight text-[#172554] dark:text-slate-100">
                {step === "register"
                  ? idLang ? "Daftar akunmu" : "Create your account"
                  : idLang ? "Verifikasi email" : "Verify your email"}
              </h1>

              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                {step === "register"
                  ? idLang
                    ? "Buat akun Personal Finance Tracker untuk mulai mengelola keuanganmu"
                    : "Create your Personal Finance Tracker account to get started"
                  : idLang
                    ? `Masukkan kode 6 digit yang dikirim ke ${email}.`
                    : `Enter the 6-digit code sent to ${email}.`}
              </p>
            </div>

            <form
              onSubmit={step === "register" ? handleRegister : handleVerify}
              className="space-y-5"
            >
              {step === "register" ? (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                      {idLang ? "Nama lengkap" : "Full name"}
                    </label>
                    <input
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#3156a3] focus:ring-2 focus:ring-[#3156a3]/15 dark:border-slate-700 dark:bg-[#111827] dark:text-white dark:placeholder:text-slate-500"
                      placeholder={idLang ? "Nama lengkap" : "Full name"}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                      Email
                    </label>
                    <input
                      type="email"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#3156a3] focus:ring-2 focus:ring-[#3156a3]/15 dark:border-slate-700 dark:bg-[#111827] dark:text-white dark:placeholder:text-slate-500"
                      placeholder={idLang ? "Alamat email" : "Email address"}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#3156a3] focus:ring-2 focus:ring-[#3156a3]/15 dark:border-slate-700 dark:bg-[#111827] dark:text-white dark:placeholder:text-slate-500"
                        type={showPassword ? "text" : "password"}
                        placeholder={
                          idLang
                            ? "Password (minimal 8 karakter)"
                            : "Password (minimum 8 characters)"
                        }
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={8}
                        required
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700 dark:hover:text-white"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                    {idLang ? "Kode OTP" : "OTP code"}
                  </label>
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-center text-xl tracking-[0.5em] text-slate-900 outline-none transition focus:border-[#3156a3] focus:ring-2 focus:ring-[#3156a3]/15 dark:border-slate-700 dark:bg-[#111827] dark:text-white"
                    placeholder="000000"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    inputMode="numeric"
                    maxLength={6}
                    required
                  />
                </div>
              )}

              {message && (
                <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700 dark:bg-blue-950/30 dark:text-blue-300">
                  {message}
                </p>
              )}

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#172554] py-3.5 text-sm font-semibold text-white transition hover:bg-[#1e3a6e] disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {loading
                  ? idLang ? "Mohon tunggu..." : "Please wait..."
                  : step === "register"
                    ? idLang ? "Kirim OTP" : "Send OTP"
                    : idLang ? "Verifikasi & Buat Akun" : "Verify & Create Account"}

                {!loading && <ArrowUpRight size={18} />}
              </button>
            </form>

            {step === "verify" && (
              <button
                type="button"
                onClick={() => {
                  setStep("register");
                  setOtp("");
                  setError("");
                  setMessage("");
                }}
                className="mt-5 w-full text-sm font-medium text-slate-500 transition hover:text-[#172554] dark:text-slate-400 dark:hover:text-blue-300"
              >
                {idLang ? "Kembali ke pendaftaran" : "Back to registration"}
              </button>
            )}

            {step === "register" && (
              <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
                {idLang ? "Sudah punya akun?" : "Already have an account?"}{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[#3156a3] transition hover:text-[#172554] dark:text-blue-400 dark:hover:text-blue-300"
                >
                  {idLang ? "Masuk" : "Login"}
                </Link>
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
