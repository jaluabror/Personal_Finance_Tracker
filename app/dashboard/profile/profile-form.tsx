
"use client";

import { useState } from "react";
import { useLanguage } from "../language-context";

export default function ProfileForm({
  initialName,
  email: initialEmail,
}: {
  initialName: string;
  email: string;
  initialImage: string;
}) {
  const { language } = useLanguage();
  const idLang = language === "id";

  const [name, setName] = useState(initialName);
  const [email] = useState(initialEmail);
  const [editing, setEditing] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const inputClass =
    "mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(
          data.message ||
            (idLang ? "Gagal memperbarui profil" : "Failed to update profile")
        );
        return;
      }

      setName(data.user.name || "");
      setMessage(
        idLang ? "Profil berhasil diperbarui" : "Profile updated successfully"
      );
      setEditing(false);
    } catch {
      setMessage(
        idLang ? "Gagal menghubungi server" : "Failed to contact server"
      );
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPasswordMessage("");

    if (newPassword !== confirmPassword) {
      setPasswordMessage(
        idLang
          ? "Konfirmasi password tidak cocok"
          : "Password confirmation does not match"
      );
      return;
    }

    if (newPassword.length < 8) {
      setPasswordMessage(
        idLang
          ? "Password minimal 8 karakter"
          : "Password must be at least 8 characters"
      );
      return;
    }

    setPasswordLoading(true);

    try {
      const res = await fetch("/api/profile/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        setPasswordMessage(
          data.message ||
            (idLang ? "Gagal mengubah password" : "Failed to change password")
        );
        return;
      }

      setPasswordMessage(
        idLang ? "Password berhasil diubah" : "Password changed successfully"
      );
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setPasswordMessage(
        idLang ? "Gagal menghubungi server" : "Failed to contact server"
      );
    } finally {
      setPasswordLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="space-y-5">
        <h2 className="text-lg font-bold">
          {idLang ? "Informasi Akun" : "Account Information"}
        </h2>

        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-600 dark:bg-blue-950">
            {name.charAt(0).toUpperCase() || "U"}
          </div>
          <div>
            <p className="font-semibold">{name || "User"}</p>
            <p className="text-sm text-gray-500">{email}</p>
          </div>
        </div>

        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
          >
            {idLang ? "Edit Profil" : "Edit Profile"}
          </button>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label>{idLang ? "Nama Lengkap" : "Full Name"}</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label>Email</label>
              <input
                type="email"
                value={email}
                disabled
                className={`${inputClass} cursor-not-allowed opacity-60`}
              />
              <p className="mt-1 text-xs text-gray-500">
                {idLang
                  ? "Perubahan email memerlukan verifikasi"
                  : "Email changes will require verification"}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                disabled={loading}
                className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
              >
                {loading
                  ? idLang
                    ? "Menyimpan..."
                    : "Saving..."
                  : idLang
                    ? "Simpan Perubahan"
                    : "Save Changes"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setName(initialName);
                  setEditing(false);
                  setMessage("");
                }}
                className="rounded-lg bg-gray-500 px-5 py-2 text-white"
              >
                {idLang ? "Batal" : "Cancel"}
              </button>
            </div>
          </form>
        )}

        {message && <p className="text-sm text-blue-600">{message}</p>}
      </section>

      <hr className="border-gray-200 dark:border-gray-700" />

      <section className="space-y-5">
        <div>
          <h2 className="text-lg font-bold">
            {idLang ? "Ubah Password" : "Change Password"}
          </h2>
          <p className="text-sm text-gray-500">
            {idLang ? "Minimal 8 karakter." : "Minimum 8 characters."}
          </p>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label>{idLang ? "Password Saat Ini" : "Current Password"}</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label>{idLang ? "Password Baru" : "New Password"}</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={inputClass}
              minLength={8}
              required
            />
          </div>

          <div>
            <label>
              {idLang ? "Konfirmasi Password Baru" : "Confirm New Password"}
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={inputClass}
              required
            />
          </div>

          <button
            type="submit"
            disabled={passwordLoading}
            className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
          >
            {passwordLoading
              ? idLang
                ? "Memproses..."
                : "Processing..."
              : idLang
                ? "Ubah Password"
                : "Change Password"}
          </button>
        </form>

        {passwordMessage && (
          <p className="text-sm text-blue-600">{passwordMessage}</p>
        )}
      </section>
    </div>
  );
}
