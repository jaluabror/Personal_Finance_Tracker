
export const instant = false;

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import DeleteTransactionButton from "./delete-transaction-button";
import Link from "next/link";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  CalendarDays,
  ChartNoAxesCombined,
  Receipt,
  Rocket,
  Bell,
} from "lucide-react";
import FinancialOverviewChart from "./financial-overview-chart";
import T from "./translated-text";


const formatRupiah = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

const formatShort = (amount: number) => {
  if (amount >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(1)} M`;
  }
  if (amount >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(1)} jt`;
  }
  if (amount >= 1_000) {
    return `Rp ${(amount / 1_000).toFixed(0)} rb`;
  }
  return formatRupiah(amount);
};

const chartColors = [
  "#2563eb",
  "#60a5fa",
  "#0f172a",
  "#93c5fd",
  "#64748b",
  "#38bdf8",
];

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const transactions = await prisma.transaction.findMany({
    where: {
      userId: session.user.id,
    },
    orderBy: {
      date: "desc",
    },
    include: {
      category: true,
    },
  });

  const pendingCount = await prisma.pendingGmailTransaction.count({
  where: {
    userId: session.user.id,
    status: "PENDING",
  },
});

  const savingsEntries = await prisma.savingsEntry.findMany({
  where: {
    account: {
      userId: session.user.id,
    },
  },
  include: {
    account: {
      select: {
        name: true,
      },
    },
  },
  orderBy: {
    date: "asc",
  },
});
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true },
  });

  const income = transactions
    .filter((item) => item.type === "INCOME")
    .reduce((total, item) => total + Number(item.amount), 0);

  const expense = transactions
    .filter((item) => item.type === "EXPENSE")
    .reduce((total, item) => total + Number(item.amount), 0);

  const investment = transactions
  .filter((item) => item.type === "INVESTMENT")
  .reduce((total, item) => total + Number(item.amount), 0);

  const savings = savingsEntries.reduce(
  (total, item) =>
    total +
    (item.type === "DEPOSIT"
      ? Number(item.amount)
      : -Number(item.amount)),
  0
);

  const balance = income - expense - investment - savings;

  // Monthly chart
  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (11 - i));

    const monthTransactions = transactions.filter((item) => {
      const transactionDate = new Date(item.date);

      return (
        transactionDate.getMonth() === date.getMonth() &&
        transactionDate.getFullYear() === date.getFullYear()
      );
    });

    return {
       monthKey: `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`,
      month: date.toLocaleDateString("id-ID", {
        month: "short",
        year: "2-digit",
      }),
      income: monthTransactions
        .filter((item) => item.type === "INCOME")
        .reduce((total, item) => total + Number(item.amount), 0),
      expense: monthTransactions
        .filter((item) => item.type === "EXPENSE")
        .reduce((total, item) => total + Number(item.amount), 0),
        investment: monthTransactions
      .filter((item) => item.type === "INVESTMENT")
      .reduce((total, item) => total + Number(item.amount), 0),
      savings: savingsEntries
  .filter((item) => {
    const entryDate = new Date(item.date);

    return (
      entryDate.getMonth() === date.getMonth() &&
      entryDate.getFullYear() === date.getFullYear()
    );
  })
  .reduce(
    (total, item) =>
      total +
      (item.type === "DEPOSIT"
        ? Number(item.amount)
        : -Number(item.amount)),
    0
  ),
          };
  });

  const maxMonthlyValue = Math.max(
    ...monthlyData.flatMap((item) => [item.income, item.expense]),
    1
  );

  // Income sources
  const incomeSources = transactions
    .filter((item) => item.type === "INCOME")
    .reduce((result, item) => {
      const name = item.category.name;
      result[name] = (result[name] || 0) + Number(item.amount);
      return result;
    }, {} as Record<string, number>);

  const incomeBreakdown = Object.entries(incomeSources)
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount);

  const maxIncomeSource = Math.max(
    ...incomeBreakdown.map((item) => item.amount),
    1
  );
  const createMonthlyBreakdown = (type: "INVESTMENT" | "SAVINGS") =>
  Array.from({ length: 12 }, (_, i) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (11 - i));

    const monthTransactions = transactions.filter((item) => {
      const transactionDate = new Date(item.date);

      return (
        transactionDate.getMonth() === date.getMonth() &&
        transactionDate.getFullYear() === date.getFullYear() &&
        item.type === type
      );
    });

    const categories = monthTransactions.reduce((result, item) => {
      const name = item.category.name;
      result[name] = (result[name] || 0) + Number(item.amount);
      return result;
    }, {} as Record<string, number>);

    return {
      monthKey: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
      monthLabel: date.toLocaleDateString("id-ID", {
        month: "long",
        year: "numeric",
      }),
      categories,
    };
  });

const monthlyInvestmentData = createMonthlyBreakdown("INVESTMENT");
const monthlySavingsData = Array.from({ length: 12 }, (_, i) => {
  const date = new Date();
  date.setDate(1);
  date.setMonth(date.getMonth() - (11 - i));

  const nextMonth = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    1
  );

  const entries = savingsEntries.filter(
    (item) => new Date(item.date) < nextMonth
  );

  const categories = entries.reduce((result, item) => {
    const name = item.account.name;
    const amount =
      item.type === "DEPOSIT"
        ? Number(item.amount)
        : -Number(item.amount);

    result[name] = (result[name] || 0) + amount;
    return result;
  }, {} as Record<string, number>);

  return {
    monthKey: `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}`,
    monthLabel: date.toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric",
    }),
    categories: Object.fromEntries(
      Object.entries(categories).filter(([, amount]) => amount > 0)
    ),
  };
});
  const recentTransactions = transactions.slice(0, 7);
  const monthlyExpenseData = Array.from({ length: 12 }, (_, i) => {
  const date = new Date();
  date.setDate(1);
  date.setMonth(date.getMonth() - (11 - i));
  

  const monthTransactions = transactions.filter((item) => {
    const transactionDate = new Date(item.date);

    return (
      transactionDate.getMonth() === date.getMonth() &&
      transactionDate.getFullYear() === date.getFullYear() &&
      item.type === "EXPENSE"
    );
  });

  const categories = monthTransactions.reduce((result, item) => {
    const name = item.category.name;

    result[name] = (result[name] || 0) + Number(item.amount);

    return result;
  }, {} as Record<string, number>);

  return {
  monthKey: `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`,
  monthLabel: date.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  }),
  categories,
};
  
});

  return (
    <main className="min-h-screen bg-gray-100 p-4 text-gray-900 dark:bg-gray-950 dark:text-white md:p-7">
      <div className="mx-auto max-w-[1500px] space-y-7">

        {/* Page Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
            <T id="Ringkasan" en="Overview" /> / <T id="Semua Laporan" en="All Reports" />
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">
            <T id="Ringkasan Keuangan" en="Financial Overview" />
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              <T id="Selamat datang kembali" en="Welcome Back" />, {user?.name || session.user.email}
            </p>
          </div>

          
<div className="flex items-center gap-3">
  <Link
    href="/dashboard/pending"
    className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
    title="Pending Transactions"
  >
    <Bell size={21} />

    {pendingCount > 0 && (
      <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
        {pendingCount > 9 ? "9+" : pendingCount}
      </span>
    )}
  </Link>

  <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm dark:border-gray-800 dark:bg-gray-900">
    <T id="Gapai tujuan keuangan kamu dengan FinanceTrack" en="Reach your financial goals with FinanceTrack" />
    <Rocket size={17} />
  </div>
</div>

        </header>

       {pendingCount > 0 && (
  <Link
    href="/dashboard/pending"
    className="flex items-center justify-between gap-4 rounded-2xl border border-orange-200 bg-orange-50 p-5 transition hover:bg-orange-100 dark:border-orange-900 dark:bg-orange-950/30 dark:hover:bg-orange-950/50"
  >
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-900">
        <Bell size={22} />
      </div>

      <div>
        <p className="font-bold text-orange-800 dark:text-orange-300">
          <T id="Transaksi Pending" en="Pending Transactions" />
        </p>

        <p className="text-sm text-orange-700 dark:text-orange-400">
          {pendingCount} <T id="transaksi Gmail belum direview" en="Gmail transactions awaiting review" />
        </p>
      </div>
    </div>

    <span className="shrink-0 rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white">
      <T id="Buka" en="Open" />
    </span>
  </Link>
)}

        {/* Summary Cards */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <div className="rounded-2xl bg-blue-600 p-6 text-white shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                <Wallet size={23} />
              </div>
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs">
                <T id="Total Saldo" en="Total Balance" />
              </span>
            </div>

            <p className="mt-6 text-sm text-blue-100">
              <T id="Saldo saat ini" en="Your current balance" />
            </p>
            <h2 className="mt-2 break-words text-2xl font-bold md:text-3xl">
              {formatRupiah(balance)}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-600 dark:bg-green-950">
                <TrendingUp size={23} />
              </div>
              <span className="rounded-full bg-green-50 px-3 py-1 text-xs text-green-600 dark:bg-green-950">
                <T id="Pendapatan" en="Income" />
              </span>
            </div>

            <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
              <T id="Total pendapatan" en="Total income" />
            </p>
            <h2 className="mt-2 break-words text-2xl font-bold md:text-3xl">
              {formatRupiah(income)}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:col-span-2 xl:col-span-1">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-950">
                <TrendingDown size={23} />
              </div>
              <span className="rounded-full bg-red-50 px-3 py-1 text-xs text-red-600 dark:bg-red-950">
                <T id="Pengeluaran" en="Expense" />
              </span>
            </div>

            <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
              <T id="Total pengeluaran" en="Total expenses" />
            </p>
            <h2 className="mt-2 break-words text-2xl font-bold md:text-3xl">
              {formatRupiah(expense)}
            </h2>
          </div>

          {/* Investment */}
<div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
  <div className="flex items-center justify-between">
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-950">
      <TrendingUp size={23} />
    </div>
    <span className="rounded-full bg-purple-50 px-3 py-1 text-xs text-purple-600 dark:bg-purple-950">
      <T id="Investasi" en="Investment" />
    </span>
  </div>
  <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
    <T id="Total investasi" en="Total investment" />
  </p>
  <h2 className="mt-2 break-words text-2xl font-bold md:text-3xl">
    {formatRupiah(investment)}
  </h2>
</div>

{/* Savings */}
<div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
  <div className="flex items-center justify-between">
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-100 text-yellow-600 dark:bg-yellow-950">
      <Wallet size={23} />
    </div>
    <span className="rounded-full bg-yellow-50 px-3 py-1 text-xs text-yellow-600 dark:bg-yellow-950">
      <T id="Tabungan" en="Savings" />
    </span>
  </div>
  <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
    <T id="Total tabungan" en="Total savings" />
  </p>
  <h2 className="mt-2 break-words text-2xl font-bold md:text-3xl">
    {formatRupiah(savings)}
  </h2>
</div>
        </section>

        {/* Financial Overview Chart */}
        {/* Financial Overview + Expense Breakdown */}
<section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
  <FinancialOverviewChart
    monthlyData={monthlyData}
    monthlyExpenseData={monthlyExpenseData}
    monthlyInvestmentData={monthlyInvestmentData}
    monthlySavingsData={monthlySavingsData}
  />
</section>

        {/* Income Sources + Balance Info */}
        <section className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-7">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">
                  <T id="Sumber Pendapatan" en="Income Sources" />
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  <T id="Pendapatan berdasarkan kategori" en="Income by category" />
                </p>
              </div>
              <TrendingUp className="text-blue-600" size={23} />
            </div>

            <div className="mt-6 space-y-5">
              {incomeBreakdown.length === 0 ? (
                <p className="text-sm text-gray-500">
                  <T id="Belum ada data pendapatan" en="No income data yet" />
                </p>
              ) : (
                incomeBreakdown.slice(0, 6).map((item, index) => (
                  <div key={item.name}>
                    <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                      <span className="truncate font-medium">
                        {item.name}
                      </span>
                      <span className="shrink-0 font-semibold">
                        {formatRupiah(item.amount)}
                      </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${(item.amount / maxIncomeSource) * 100}%`,
                          backgroundColor:
                            chartColors[index % chartColors.length],
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Financial Balance */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-7">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">
                  <T id="Saldo Keuangan" en="Financial Balance" />
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  <T id="Ringkasan pendapatan dan pengeluaran" en="Your income and expense summary" />
                </p>
              </div>
              <ChartNoAxesCombined className="text-blue-600" size={24} />
            </div>

           <div className="mt-7 space-y-6">
  {[
    { label: "Income", amount: income, color: "bg-blue-600" },
    { label: "Expense", amount: expense, color: "bg-red-500" },
    { label: "Investment", amount: investment, color: "bg-purple-500" },
    { label: "Savings", amount: savings, color: "bg-yellow-500" },
  ].map((item) => {
    const total = income + expense + investment + savings;
    const percentage = total > 0
      ? (item.amount / total) * 100
      : 0;

    return (
      <div key={item.label}>
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-gray-500">{item.label}</span>
          <span className="font-semibold">
            {Math.round(percentage)}%
          </span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
          <div
            className={`h-full rounded-full ${item.color}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  })}
</div>

            <div className="mt-8 rounded-xl bg-blue-50 p-5 dark:bg-blue-950/40">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                <T id="Saldo Keuangan Bersih" en="Net Financial Balance" />
              </p>
              <p className="mt-2 break-words text-2xl font-bold text-blue-600">
                {formatRupiah(balance)}
              </p>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                {<T id="Total pendapatan dikurangi total pengeluaran, Investasi, dan Tabungan" en="Total income minus total expense, Investment and Savings" />}
              </p>
            </div>
          </div>
        </section>

        {/* Recent Transactions */}
<section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-7">
  <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
    <div>
      <h2 className="text-lg font-bold">
        <T id="Transaksi Terkini" en="Recent Transactions" />
      </h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        <T id="Aktivitas keuangan terbaru kamu" en="Your latest financial activity" />
      </p>
    </div>

    <Link
      href="/dashboard/transactions"
      className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
    >
      <T id="Lihat Semua Transaksi" en="View All Transactions" />
    </Link>
  </div>

  {recentTransactions.length === 0 ? (
    <div className="py-12 text-center">
      <Receipt size={36} className="mx-auto text-gray-400" />
      <p className="mt-3 font-medium">
        <T id="Belum ada transaksi" en="No transactions yet" />
      </p>
      <p className="mt-1 text-sm text-gray-500">
        <T id="Tambahkan transaksi pertama kamu" en="Add your first transaction" />
      </p>
    </div>
  ) : (
    <div className="space-y-2">
      {recentTransactions.map((item) => (
        <div
          key={item.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl p-3 transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                item.type === "INCOME"
                  ? "bg-green-100 text-green-600 dark:bg-green-950"
                  : "bg-red-100 text-red-600 dark:bg-red-950"
              }`}
            >
              {item.type === "INCOME" ? (
                <ArrowDownRight size={22} />
              ) : (
                <ArrowUpRight size={22} />
              )}
            </div>

            <div className="min-w-0">
              <p className="truncate font-semibold">{item.title}</p>
              <p className="text-xs text-gray-500">
                {item.category.name} ·{" "}
                {new Date(item.date).toLocaleDateString("id-ID")}
              </p>
            </div>
          </div>

          <p
            className={`whitespace-nowrap text-sm font-bold ${
              item.type === "INCOME"
                ? "text-green-600"
                : "text-red-600"
            }`}
          >
            {item.type === "INCOME" ? "+" : "-"}
            {formatRupiah(Number(item.amount))}
          </p>
        </div>
      ))}
    </div>
      )}
        </section>

      </div>
    </main>
  );
}
