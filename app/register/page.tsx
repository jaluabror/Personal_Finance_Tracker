"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"register" | "verify">("register");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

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
        setError(data.error || "Failed to send OTP");
        return;
      }

      setStep("verify");
      setMessage("The OTP code has been sent to your email");
    } catch {
      setError("An error occurred. Please try again.");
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
        setError(data.error || "Verifikasi gagal");
        return;
      }

      router.push("/login?verified=true");
    } catch {
      setError("An error occurred. Please try again.");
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
        <h1 className="text-2xl font-bold">
          {step === "register" ? "Create Account" : "Verify Email"}
        </h1>

        <p className="text-sm text-gray-500">
          {step === "register"
            ? "Register your Personal Finance Tracker account."
            : `Enter the 6-digit code sent to ${email}.`}
        </p>

        {step === "register" ? (
          <>
            <input
              className="w-full rounded-lg border p-3"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <input
              className="w-full rounded-lg border p-3"
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              className="w-full rounded-lg border p-3"
              type="password"
              placeholder="Password (minimum 8 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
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

        {message && (
          <p className="text-sm text-green-600">{message}</p>
        )}

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-black p-3 font-semibold text-white disabled:opacity-50"
        >
          {loading
            ? "Please wait..."
            : step === "register"
              ? "Send OTP"
              : "Verify & Create Account"}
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
            Back to registration
          </button>
        )}

        {step === "register" && (
          <p className="text-center text-sm text-gray-500">
            Already have an account?{" "}
            <a href="/login" className="font-semibold text-black">
              Login
            </a>
          </p>
        )}
      </form>
    </main>
  );
}