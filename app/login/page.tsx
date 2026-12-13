
"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [language, setLanguage] = useState<"id" | "en">("id");
  useEffect(() => {
  const saved = localStorage.getItem("app-language");
  if (saved === "id" || saved === "en") {
    setLanguage(saved);
  }
}, []);

function changeLanguage() {
  const next = language === "id" ? "en" : "id";
  setLanguage(next);
  localStorage.setItem("app-language", next);
}

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
    <main className="flex min-h-screen items-center justify-center bg-gray-100 p-4 text-gray-900">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md space-y-4 rounded-xl bg-white p-8 shadow"
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={changeLanguage}
            className="rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-gray-100"
          >
            {idLang ? "ID" : "EN"}
          </button>
        </div>

        <h1 className="text-2xl font-bold">
          {idLang ? "Selamat Datang Kembali" : "Welcome Back"}
        </h1>

        <p className="text-sm text-gray-500">
          {idLang
            ? "Masuk ke Personal Finance Tracker."
            : "Login to your Personal Finance Tracker."}
        </p>

        <input
          type="email"
          placeholder={idLang ? "Alamat Email" : "Email Address"}
          className="w-full rounded-lg border p-3"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder={idLang ? "Password" : "Password"}
            className="w-full rounded-lg border p-3 pr-12"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-black p-3 font-semibold text-white disabled:opacity-50"
        >
          {loading
            ? idLang ? "Sedang masuk..." : "Logging in..."
            : idLang ? "Masuk" : "Login"}
        </button>

        <p className="text-center text-sm text-gray-500">
          {idLang ? "Belum punya akun?" : "Don't have an account?"}{" "}
          <a href="/register" className="font-semibold text-black">
            {idLang ? "Daftar" : "Register"}
          </a>
        </p>
      </form>
    </main>
  );
}
