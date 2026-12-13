
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

type Language = "id" | "en";

const translations = {
  id: {
    dashboard: "Dasbor",
    transactions: "Transaksi",
    savings: "Tabungan",
    settings: "Pengaturan",
    logout: "Keluar",
    income: "Pemasukan",
    expense: "Pengeluaran",
    investment: "Investasi",
    balance: "Saldo",
    history: "Riwayat Transaksi",
    addTransaction: "Tambah Transaksi",
    currentBalance: "Saldo Saat Ini",
    deposit: "Setor",
    withdrawal: "Tarik",
    delete: "Hapus",
    save: "Simpan",
    cancel: "Batal",
    language: "Bahasa",
    indonesian: "Indonesia",
    english: "Inggris",
    account: "Akun",
    mainMenu: "Menu Utama",
  },
  en: {
    dashboard: "Dashboard",
    transactions: "Transactions",
    savings: "Savings",
    settings: "Settings",
    logout: "Logout",
    income: "Income",
    expense: "Expense",
    investment: "Investment",
    balance: "Balance",
    history: "Transaction History",
    addTransaction: "Add Transaction",
    currentBalance: "Current Balance",
    deposit: "Deposit",
    withdrawal: "Withdrawal",
    delete: "Delete",
    save: "Save",
    cancel: "Cancel",
    language: "Language",
    indonesian: "Indonesian",
    english: "English",
    account: "Account",
    mainMenu: "Main Menu",
  },
};

type LanguageContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: keyof typeof translations.id) => string;
};

const LanguageContext =
  createContext<LanguageContextType | null>(null);

export function LanguageProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [language, setLanguage] = useState<Language>("id");
  const [ready, setReady] = useState(false);
  

  useEffect(() => {
    const saved = localStorage.getItem("app-language");

    if (saved === "id" || saved === "en") {
      setLanguage(saved);
    }

    setReady(true);
  }, []);

  function changeLanguage(value: Language) {
    setLanguage(value);
    localStorage.setItem("app-language", value);
  }

  function t(key: keyof typeof translations.id) {
    return translations[language][key];
  }

  if (!ready) return null;

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage: changeLanguage,
        t,
      }}
    >
      {children
      }
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error(
      "useLanguage must be used inside LanguageProvider"
    );
  }

  return context;
}
