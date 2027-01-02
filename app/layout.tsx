  import type { Metadata, Viewport } from "next";
  import { Inter } from "next/font/google";
  import "./globals.css";

  const inter = Inter({
    variable: "--font-inter",
    subsets: ["latin"],
  });

  export const metadata: Metadata = {
    title: "Personal Finance Tracker",
    description: "Manage Your Income, Expenses, And Budget.",
    applicationName: "Personal Finance Tracker",
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: "Finance Tracker",
    },
    icons: {
    icon: "/icon-512.png",
    apple: "/icon-192.png",
  },
  };

  export const viewport: Viewport = {
    themeColor: "#2563eb",
  };
  export default function RootLayout({
    children,
  }: Readonly<{
    children: React.ReactNode;
  }>) {
    return (
      <html lang="id" className={`${inter.variable} h-full antialiased`}>
        <body className="min-h-full flex flex-col font-[var(--font-inter)]">
  {children}
</body>
      </html>
    );
  }