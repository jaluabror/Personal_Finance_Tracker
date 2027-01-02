
"use client";

import { useState } from "react";
import T from "./translated-text";
import type { ReactNode } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "./language-context";


type MonthlyData = {
  monthKey: string;
  month: string;
  income: number;
  expense: number;
  investment: number;
  savings: number;
};

type BreakdownMonth = {
  monthKey: string;
  monthLabel: string;
  categories: Record<string, number>;
};

type Props = {
  monthlyData: MonthlyData[];
  monthlyExpenseData: BreakdownMonth[];
  monthlyInvestmentData: BreakdownMonth[];
  monthlySavingsData: BreakdownMonth[];
};

const periods = [
  { label: "1 Bulan", en: "1 Month", value: 1 },
  { label: "3 Bulan", en: "3 Months", value: 3 },
  { label: "6 Bulan", en: "6 Months", value: 6 },
  { label: "1 Tahun", en: "1 Year", value: 12 },
];

const chartColors = [
  "#2563eb",
  "#60a5fa",
  "#0f172a",
  "#93c5fd",
  "#64748b",
  "#38bdf8",
];

const formatRupiah = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

const formatShort = (amount: number) => {
  if (amount >= 1_000_000_000)
    return `Rp ${(amount / 1_000_000_000).toFixed(1)} M`;
  if (amount >= 1_000_000)
    return `Rp ${(amount / 1_000_000).toFixed(1)} jt`;
  if (amount >= 1_000)
    return `Rp ${(amount / 1_000).toFixed(0)} rb`;
  return formatRupiah(amount);
};

function BreakdownChart({
  title,
  subtitle,
  data,
  emptyMessage,
}: {
  title: ReactNode;
  subtitle: ReactNode;
  data: BreakdownMonth[];
  emptyMessage: ReactNode;
}) {
  const [selectedMonth, setSelectedMonth] = useState(
    data[data.length - 1]?.monthKey ?? ""
  );

  const selectedData = data.find(
    (item) => item.monthKey === selectedMonth
  );

  const breakdown = Object.entries(selectedData?.categories ?? {})
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount);

  const total = breakdown.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  let currentPercent = 0;

  const segments = breakdown.map((item, index) => {
    const percent = (item.amount / Math.max(total, 1)) * 100;
    const start = currentPercent;
    currentPercent += percent;

    return `${chartColors[index % chartColors.length]} ${start}% ${currentPercent}%`;
  });

  const donutStyle = {
    background:
      segments.length > 0
        ? `conic-gradient(${segments.join(", ")})`
        : "#e5e7eb",
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-7">
      <h2 className="text-lg font-bold">{title}</h2>

      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {subtitle}
      </p>

      <select
        value={selectedMonth}
        onChange={(e) => setSelectedMonth(e.target.value)}
        className="mt-4 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
      >
        {data.map((item) => (
          <option key={item.monthKey} value={item.monthKey}>
            {item.monthLabel}
          </option>
        ))}
      </select>

      <div
        key={selectedMonth}
        className="donut-animation relative mx-auto my-7 flex h-48 w-48 items-center justify-center rounded-full"
        style={donutStyle}
      >
        <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white dark:bg-gray-900">
          <span className="text-xs text-gray-500">
            <T id="Total" en="Total" />
          </span>
          <span className="mt-1 text-lg font-bold">
            {formatShort(total)}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {breakdown.length === 0 ? (
          <p className="text-center text-sm text-gray-500">
            {emptyMessage}
          </p>
        ) : (
          breakdown.map((item, index) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{
                    backgroundColor:
                      chartColors[index % chartColors.length],
                  }}
                />
                <span className="truncate">{item.name}</span>
              </div>

              <div className="shrink-0 text-right">
                <p className="font-semibold">
                  {formatRupiah(item.amount)}
                </p>
                <p className="text-xs text-gray-500">
                  {Math.round((item.amount / Math.max(total, 1)) * 100)}%
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function FinancialOverviewChart({
  monthlyData,
  monthlyExpenseData,
  monthlyInvestmentData,
  monthlySavingsData,
}: Props) {
  const { language } = useLanguage();
  const [period, setPeriod] = useState(6);
  const [animationKey, setAnimationKey] = useState(0);

  const [selectedMonth, setSelectedMonth] = useState(
  monthlyData[monthlyData.length - 1]?.monthKey ?? ""
);

  const [calendarOpen, setCalendarOpen] = useState(false);

  const [calendarMonth, setCalendarMonth] = useState(() => {
  const [year, month] = (
    monthlyData[monthlyData.length - 1]?.monthKey ?? ""
  ).split("-").map(Number);

  return new Date(year || new Date().getFullYear(), (month || 1) - 1, 1);
});

  const changePeriod = (value: number) => {
  setPeriod(value);
  setCalendarOpen(false);
  setAnimationKey((prev) => prev + 1);
  
};

  const filteredData =
  period === 1
    ? monthlyData.filter((item) => item.monthKey === selectedMonth)
    : monthlyData.slice(-period);
  const totalIncome = filteredData.reduce(
    (total, item) => total + item.income,
    0
  );

  const totalExpense = filteredData.reduce(
    (total, item) => total + item.expense,
    0
  );

  const totalInvestment = filteredData.reduce(
    (total, item) => total + item.investment,
    0
  );

  const totalSavings = filteredData.reduce(
    (total, item) => total + item.savings,
    0
  );

  const maxValue = Math.max(
    ...filteredData.flatMap((item) => [
      item.income,
      item.expense,
      item.investment,
      item.savings,
    ]),
    1
  );

  const chartItems = [
  { label: "Pendapatan", en: "Income", key: "income" as const, color: "bg-blue-600" },
  { label: "Pengeluaran", en: "Expense", key: "expense" as const, color: "bg-gray-800 dark:bg-gray-400" },
  { label: "Investasi", en: "Investment", key: "investment" as const, color: "bg-purple-600" },
  { label: "Tabungan", en: "Savings", key: "savings" as const, color: "bg-yellow-500" },
];

  return (
    <>
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-7 xl:col-span-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold">
              <T id="Ringkasan Keuangan" en="Financial Overview" />
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              <T id="Pendapatan, pengeluaran, investasi, dan tabungan over time" en="Income, expenses, investment and savings over time" />
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
  {period === 1 && (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
  if (calendarOpen) {
    setCalendarOpen(false);
  } else {
    const [year, month] = selectedMonth.split("-").map(Number);
    setCalendarMonth(new Date(year, month - 1, 1));
    setCalendarOpen(true);
  }
}}
        className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium dark:border-gray-700 dark:bg-gray-800"
      >
        {new Date(
          Number(selectedMonth.split("-")[0]),
          Number(selectedMonth.split("-")[1]) - 1
        ).toLocaleDateString(language === "id" ? "id-ID" : "en-US", {
          month: "long",
          year: "numeric",
        })}
        <ChevronDown className="ml-2 inline" size={16} />
      </button>

            {calendarOpen && (
        <div className="absolute right-0 top-full z-30 mt-3 w-80 rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl shadow-black/10 dark:border-gray-700 dark:bg-gray-900">
          <div className="mb-5">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
              {language === "id" ? "Pilih Periode" : "Select Period"}
            </p>
            <h3 className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">
              {language === "id" ? "Pilih Bulan & Tahun" : "Select Month & Year"}
            </h3>
          </div>

          <div className="mb-5 flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2 dark:bg-gray-800">
            <button
              type="button"
              disabled={calendarMonth.getFullYear() <= new Date().getFullYear() - 9}
              onClick={() =>
                setCalendarMonth(
                  new Date(calendarMonth.getFullYear() - 1, calendarMonth.getMonth(), 1)
                )
              }
              className="rounded-lg p-2 transition hover:bg-gray-200 disabled:opacity-30 dark:hover:bg-gray-700"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="text-lg font-bold text-gray-900 dark:text-white">
              {calendarMonth.getFullYear()}
            </span>

            <button
              type="button"
              disabled={calendarMonth.getFullYear() >= new Date().getFullYear()}
              onClick={() =>
                setCalendarMonth(
                  new Date(calendarMonth.getFullYear() + 1, calendarMonth.getMonth(), 1)
                )
              }
              className="rounded-lg p-2 transition hover:bg-gray-200 disabled:opacity-30 dark:hover:bg-gray-700"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <p className="mb-3 text-sm font-medium text-gray-500 dark:text-gray-400">
            {language === "id" ? "Bulan" : "Month"}
          </p>

          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 12 }, (_, i) => {
              const isSelected = calendarMonth.getMonth() === i;

              return (
                <button
                  key={i}
                  type="button"
                  onClick={() =>
                    setCalendarMonth(new Date(calendarMonth.getFullYear(), i, 1))
                  }
                  className={`rounded-xl py-3 text-sm font-medium transition ${
                    isSelected
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                      : "bg-gray-50 text-gray-600 hover:bg-blue-50 hover:text-blue-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  }`}
                >
                  {new Date(2000, i, 1).toLocaleDateString(
                    language === "id" ? "id-ID" : "en-US",
                    { month: "short" }
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              const value = `${calendarMonth.getFullYear()}-${String(
                calendarMonth.getMonth() + 1
              ).padStart(2, "0")}`;

              setSelectedMonth(value);
              setCalendarOpen(false);
              setAnimationKey((prev) => prev + 1);
            }}
            className="mt-5 w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            {language === "id" ? "Terapkan" : "Apply"}
          </button>
        </div>
      )}
    </div>
  )}

  <div className="flex flex-wrap gap-1 rounded-xl bg-gray-100 p-1 dark:bg-gray-800">
    {periods.map((item) => (
      <button
        key={item.value}
        onClick={() => changePeriod(item.value)}
        className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
          period === item.value
            ? "bg-blue-600 text-white shadow-sm"
            : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
        }`}
      >
        <T id={item.label} en={item.en} />
      </button>
    ))}
  </div>
</div>
</div>
        <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3 text-xs">
          {chartItems.map((item) => (
            <span key={item.key} className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
              <T id={item.label} en={item.en} />  
            </span>
          ))}
        </div>
        <div
  key={animationKey}
  className="chart-fade-in mt-5 flex h-64 items-end justify-between gap-2 border-b border-gray-200 pb-2 dark:border-gray-800 sm:gap-3"
>  {filteredData.map((item, index) => (
            <div
              key={`${item.month}-${index}`}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-3"
            >
              <div className="flex h-full w-full items-end justify-center gap-1">
                {chartItems.map((chart) => {
                  const amount = item[chart.key];
                  const height = amount > 0
                    ? Math.max((amount / maxValue) * 88, 3)
                    : 0;

                  return (
                    <div
                      key={chart.key}
                      title={`${chart.label}: ${formatRupiah(amount)}`}
                      className={`financial-bar w-full max-w-8 rounded-t-lg ${chart.color}`}
                      style={{
                        height: `${height}%`,
                        animationDelay: `${index * 80 + chartItems.indexOf(chart) * 60}ms`,
                      }}
                    />
                  );
                })}
              </div>

              <span className="whitespace-nowrap text-[11px] text-gray-500 sm:text-xs">
                {item.month}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
          <div className="rounded-xl bg-blue-50 p-4 dark:bg-blue-950/40">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              <T id="Total Pendapatan" en="Total Income" />
            </p>
            <p className="mt-1 break-words text-lg font-bold text-blue-600">
              {formatShort(totalIncome)}
            </p>
          </div>

          <div className="rounded-xl bg-gray-100 p-4 dark:bg-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              <T id="Total Pengeluaran" en="Total Expense" />
            </p>
            <p className="mt-1 break-words text-lg font-bold">
              {formatShort(totalExpense)}
            </p>
          </div>

          <div className="rounded-xl bg-purple-50 p-4 dark:bg-purple-950/40">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              <T id="Total Investasi" en="Total Investment" />
            </p>
            <p className="mt-1 break-words text-lg font-bold text-purple-600">
              {formatShort(totalInvestment)}
            </p>
          </div>

          <div className="rounded-xl bg-yellow-50 p-4 dark:bg-yellow-950/40">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              <T id="Total Tabungan" en="Total Savings" />
            </p>
            <p className="mt-1 break-words text-lg font-bold text-yellow-600">
              {formatShort(totalSavings)}
            </p>
          </div>
        </div>
      </div>

      <BreakdownChart
        title={<T id="Pemecahan Pengeluaran" en="Expense Breakdown" />}
        subtitle={<T id="Pengeluaran berdasarkan kategori" en="Expenses by category" />}
        data={monthlyExpenseData}
        emptyMessage={<T id="Tidak ada data pengeluaran" en="There is no spending data yet" />}
      />

      <BreakdownChart
        title={<T id="Pemecahan Investasi" en="Investment Breakdown" />}
        subtitle={<T id="Investasi berdasarkan kategori" en="Investments by category" />}
        data={monthlyInvestmentData}
        emptyMessage={<T id="Tidak ada data investasi" en="There is no investment data yet" />}
      />

      <BreakdownChart
        title={<T id="Pemecahan Tabungan" en="Savings Breakdown" />}
        subtitle={<T id="Tabungan berdasarkan kategori" en="Savings by category" />}
        data={monthlySavingsData}
        emptyMessage={<T id="Tidak ada data tabungan" en="There is no savings data yet" />} 
      />
    </>
  );
}
