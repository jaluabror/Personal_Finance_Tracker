
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { TouchEvent } from "react";
import {
  Sun,
  Moon,
  LayoutGrid,
  CreditCard,
  User,
  LogOut,
  Wallet,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  HandCoins,
  Settings,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useLanguage } from "./language-context";

const ICON_SIZE = 22;

export default function Sidebar({
  profileImage,
}: {
  profileImage: string;
}) {

  const pathname = usePathname();

  const { language, setLanguage, t } = useLanguage();
  const [dark, setDark] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const touchStart = useRef(0);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const isDark = saved ? saved === "dark" : true;

    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  function handleTouchStart(e: TouchEvent<HTMLElement>) {
    touchStart.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e: TouchEvent<HTMLElement>) {
    const distance = e.changedTouches[0].clientX - touchStart.current;

    if (distance < -60) setMobileOpen(false);

    if (distance > 60 && touchStart.current < 30) {
      setMobileOpen(true);
    }
  }

  const iconClass = "h-[22px] w-[22px] shrink-0";

  const menuClass = (active: boolean) =>
    `flex h-11 w-full shrink-0 items-center rounded-xl transition-all duration-200 ${
      collapsed ? "justify-center px-0" : "gap-3 px-3"
    } ${
      active
        ? "bg-blue-600 text-white shadow-md shadow-blue-200 dark:shadow-none"
        : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
    }`;
    

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed left-4 top-4 z-[9999] flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md md:hidden"
      >
        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] md:hidden"
        />
      )}

      {/* Swipe Area */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="fixed inset-y-0 left-0 z-30 w-4 md:hidden"
      />

      {/* Sidebar */}
      <aside
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`fixed inset-y-0 left-0 z-50 flex h-screen shrink-0 flex-col border-r border-gray-200 bg-white text-gray-900 shadow-xl transition-[width,transform] duration-300 ease-in-out dark:border-gray-800 dark:bg-gray-950 dark:text-white md:sticky md:top-0 md:translate-x-0 md:shadow-none
          ${collapsed ? "w-20 p-3" : "w-64 p-5"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          md:${collapsed ? "w-20" : "w-64"}`}
      >
        {/* Header */}
<div
  className={`mb-10 flex h-10 shrink-0 items-center ${
    collapsed ? "justify-center" : "justify-between"
  }`}
>
  {collapsed ? (
    <button
      onClick={() => setCollapsed(false)}
      title="Expand Sidebar"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700"
    >
      <Wallet size={24} />
    </button>
  ) : (
    <>
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
          <Wallet size={24} />
        </div>

        <h2 className="whitespace-nowrap text-xl font-bold">
          Finance<span className="text-blue-600">Track</span>
        </h2>
      </div>

      <button
        onClick={() => setCollapsed(true)}
        title="Collapse Sidebar"
        className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 md:flex"
      >
        <PanelLeftClose size={24} />
      </button>
    </>
  )}
</div>

        {/* Main Menu */}
        {!collapsed && (
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            {t("mainMenu")}
          </p>
        )}

        <nav className="flex flex-1 flex-col gap-2">
          <Link
            href="/dashboard"
            onClick={() => setMobileOpen(false)}
            title="Dashboard"
            className={menuClass(pathname === "/dashboard")}
          >
            <LayoutGrid className={iconClass} />
            {!collapsed && <span>{t("dashboard")}</span>}
          </Link>

          <Link
            href="/dashboard/transactions"
            onClick={() => setMobileOpen(false)}
            title="Transaction"
            className={menuClass(
              pathname.startsWith("/dashboard/transactions")
            )}
          >
            <CreditCard className={iconClass} />
            {!collapsed && <span>{t("transactions")}</span>}
          </Link>

          <Link
            href="/dashboard/savings"
            onClick={() => setMobileOpen(false)}
            title="Savings"
            className={menuClass(
              pathname.startsWith("/dashboard/savings")
            )}
          >
            <HandCoins className={iconClass} />
            {!collapsed && <span>{t("savings")}</span>}
          </Link>

        <Link
  href="/dashboard/profile"
  onClick={() => setMobileOpen(false)}
  title="Profile"
  className={menuClass(pathname === "/dashboard/profile")}
>
    <User className={iconClass} />  
  {!collapsed && <span>{t("account")}</span>}
</Link>
<Link
  href="/dashboard/settings"
  onClick={() => setMobileOpen(false)}
  title="Settings"
  className={menuClass(pathname.startsWith("/dashboard/settings"))}
>
  <Settings className={iconClass} />
  {!collapsed && <span>Settings</span>}
</Link>
        </nav>
 {/* App Version */}
  <div
    className={`pt-3 text-x text-gray-400 ${
      collapsed ? "text-center" : "px-2"
    }`}
    title="Personal Finance Tracker Version 1.3.0"
  >
    {collapsed ? "v1.3.0" : "Personal Finance Tracker"}
    {!collapsed && (
      <p className="mt-2 font-medium text-gray-500 dark:text-gray-500">
        Version 1.3.0
      </p>  
    )}
  </div>
        {/* Bottom Menu */}
        <div className="mt-auto space-y-2 border-t border-gray-200 pt-5 dark:border-gray-800">
  <button
    onClick={() => setLanguage(language === "id" ? "en" : "id")}
    title="Change Language"
    className={menuClass(false)}
  >
   <span className="text-sm font-bold">
  {language === "id" ? "ID" : "EN"}
  </span>
    {!collapsed && (
      <span>
        {language === "id" ? "Bahasa Indonesia" : "English"}
      </span>
    )}
  </button>
          <button
            onClick={toggleTheme}
            title={dark ? "Light Mode" : "Dark Mode"}
            className={menuClass(false)}
          >
            {dark ? (
              <Sun className={iconClass} />
            ) : (
              <Moon className={iconClass} />
            )}
            {!collapsed && (
  <span>{dark
    ? (language === "id" ? "Mode Terang" : "Light Mode")
    : (language === "id" ? "Mode Gelap" : "Dark Mode")}
  </span>
)}
          </button>

          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            title="Logout"
            className={`${menuClass(false)} text-red-500 hover:bg-red-50 dark:hover:bg-red-950`}
          >
            <LogOut className={iconClass} />
            {!collapsed && <span>{t("logout")}</span>}
          </button>
        </div>
      
      </aside>
    </>
  );
}
