
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";


export default function RegisterPage() {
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

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"register" | "verify">("register");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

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
    <main className="flex min-h-screen items-center justify-center bg-gray-100 p-4 text-gray-900">
      <form
        onSubmit={step === "register" ? handleRegister : handleVerify}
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
          {step === "register"
            ? idLang ? "Buat Akun" : "Create Account"
            : idLang ? "Verifikasi Email" : "Verify Email"}
        </h1>

        <p className="text-sm text-gray-500">
          {step === "register"
            ? idLang
              ? "Daftarkan akun Personal Finance Tracker kamu."
              : "Register your Personal Finance Tracker account."
            : idLang
              ? `Masukkan kode 6 digit yang dikirim ke ${email}.`
              : `Enter the 6-digit code sent to ${email}.`}
        </p>

        {step === "register" ? (
          <>
            <input
              className="w-full rounded-lg border p-3"
              placeholder={idLang ? "Nama Lengkap" : "Full Name"}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <input
              className="w-full rounded-lg border p-3"
              type="email"
              placeholder={idLang ? "Alamat Email" : "Email Address"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div className="relative">
              <input
                className="w-full rounded-lg border p-3 pr-12"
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
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </>
        ) : (
          <input
            className="w-full rounded-lg border p-3 text-center text-xl tracking-[0.5em]"
            placeholder="000000"
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            inputMode="numeric"
            maxLength={6}
            required
          />
        )}

        {message && <p className="text-sm text-green-600">{message}</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-black p-3 font-semibold text-white disabled:opacity-50"
        >
          {loading
            ? idLang ? "Mohon tunggu..." : "Please wait..."
            : step === "register"
              ? idLang ? "Kirim OTP" : "Send OTP"
              : idLang ? "Verifikasi & Buat Akun" : "Verify & Create Account"}
        </button>

        {step === "verify" && (
          <button
            type="button"
            onClick={() => {
              setStep("register");
              setOtp("");
              setError("");
              setMessage("");
            }}
            className="w-full text-sm text-gray-500"
          >
            {idLang ? "Kembali ke pendaftaran" : "Back to registration"}
          </button>
        )}

        {step === "register" && (
          <p className="text-center text-sm text-gray-500">
            {idLang ? "Sudah punya akun?" : "Already have an account?"}{" "}
            <a href="/login" className="font-semibold text-black">
              {idLang ? "Masuk" : "Login"}
            </a>
          </p>
        )}
      </form>
    </main>
  );
}
