
"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, ArrowUpRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [language, setLanguage] = useState<"id" | "en">("id");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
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

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(
          idLang
            ? "Email atau password salah"
            : "The email address or password is incorrect"
        );
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError(
        idLang ? "Login gagal. Coba lagi." : "Login failed. Please try again."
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
            <h1 className="text-3xl font-bold tracking-[0.08em] text-white sm:text-4xl">
              PERSONAL FINANCE
            </h1>

            <h2 className="mt-8 max-w-md text-5xl font-bold leading-tight tracking-tight">
              {idLang
                ? "Kelola uangmu dengan lebih terarah"
                : "Take control of your money"}
            </h2>

            <p className="mt-5 max-w-sm leading-7 text-slate-400">
              {idLang
                ? "Pantau pemasukan, pengeluaran, tabungan, dan investasi dalam satu tempat"
                : "Track your income, expenses, savings, and investments in one place"}
            </p>
          </div>
        </section>

        
{/* RIGHT PANEL */}
<section className="flex items-center justify-center bg-[#f8fafc] p-6 dark:bg-[#0f172a] sm:p-12">
  <div className="w-full max-w-md">
    <div className="mb-12 flex justify-end">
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
        {idLang ? "Masuk ke akunmu" : "Sign in to your account"}
      </h1>

      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
        {idLang
          ? "Masukkan email dan password untuk melanjutkan"
          : "Enter your email and password to continue"}
      </p>
    </div>

    <form onSubmit={handleLogin} className="space-y-5">
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
          Email
        </label>
        <input
          type="email"
          placeholder={idLang ? "Alamat email" : "Email address"}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#3156a3] focus:ring-2 focus:ring-[#3156a3]/15 dark:border-slate-700 dark:bg-[#111827] dark:text-white dark:placeholder:text-slate-500"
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
            type={showPassword ? "text" : "password"}
            placeholder={idLang ? "Masukkan password" : "Enter password"}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#3156a3] focus:ring-2 focus:ring-[#3156a3]/15 dark:border-slate-700 dark:bg-[#111827] dark:text-white dark:placeholder:text-slate-500"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
          ? idLang ? "Sedang masuk..." : "Logging in..."
          : idLang ? "Masuk" : "Login"}
        {!loading && <ArrowUpRight size={18} />}
      </button>
    </form>

    <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
      {idLang ? "Belum punya akun?" : "Don't have an account?"}{" "}
      <Link
        href="/register"
        className="font-semibold text-[#3156a3] transition hover:text-[#172554] dark:text-blue-400 dark:hover:text-blue-300"
      >
        {idLang ? "Daftar sekarang" : "Register now"}
      </Link>
    </p>
  </div>
</section>

      </div>
    </main>
  );
}
