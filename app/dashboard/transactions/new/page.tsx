  "use client";

  import { useEffect, useState } from "react";
  import { useRouter } from "next/navigation";

  type Category = {
    id: number;
    name: string;
    type: "INCOME" | "EXPENSE" | "INVESTMENT" | "SAVINGS";
  };

  export default function NewTransactionPage() {
    const router = useRouter();

    const [categories, setCategories] = useState<Category[]>([]);
    const [title, setTitle] = useState("");
    const [amount, setAmount] = useState("");
    const [type, setType] = useState<
    "INCOME" | "EXPENSE" | "INVESTMENT" | "SAVINGS"
  >("EXPENSE");
    const [categoryId, setCategoryId] = useState("");
    const [date, setDate] = useState("");
      useEffect(() => {
      setDate(new Date().toISOString().split("T")[0]);
      }, []);

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setCategories(data);
        } else {
          setError(data.error || "Gagal mengambil kategori");
        }
      })
      .catch(() => setError("Gagal mengambil kategori"));
  }, []);

    const filteredCategories = categories.filter(
      (category) => category.type === type
    );

    useEffect(() => {
      setCategoryId("");
    }, [type]);

    async function handleSubmit(e: React.FormEvent) {
      e.preventDefault();
      setError("");
      setLoading(true);

      try {
        const response = await fetch("/api/transactions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            amount: Number(amount),
            type,
            categoryId: Number(categoryId),
            date,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.error || "Gagal menyimpan transaksi");
          return;
        }

            setTitle("");
      setAmount("");
      setType("EXPENSE");
      setCategoryId("");
      setDate(new Date().toISOString().split("T")[0]);
      } catch {
        setError("Terjadi kesalahan. Coba lagi.");
      } finally {
        setLoading(false);
      }
    }

    return (
      <div className="mx-auto max-w-xl p-6 text-gray-900 dark:text-white">
        <div className="mx-auto max-w-xl rounded-xl bg-white p-6 text-gray-900 shadow-sm dark:bg-gray-800 dark:text-white">
          <h1 className="mb-6 text-2xl font-bold">Add Transaction</h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 placeholder:text-gray-400 dark:placeholder:text-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                placeholder="ex: Salary, Grocery, etc."
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Total (Rp)</label>
              <input
                type="text"
                inputMode="numeric"
                value={
                  amount
                  ? Number(amount).toLocaleString("id-ID", { style: "currency", currency: "IDR" })
                  : ""
                }
                onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
                required
                className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 placeholder:text-gray-400 dark:placeholder:text-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                placeholder="ex: 500.000"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Type</label>
              <select
                value={type}
              onChange={(e) =>
              setType(
                e.target.value as "INCOME" | "EXPENSE" | "INVESTMENT" | "SAVINGS"
              )
              }
                className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 placeholder:text-gray-400 dark:placeholder:text-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="EXPENSE">Expense</option>
                <option value="INCOME">Income</option>
                <option value="INVESTMENT">Investment</option>
                <option value="SAVINGS">Savings</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 placeholder:text-gray-400 dark:placeholder:text-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="">Choose a category</option>
                {filteredCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 placeholder:text-gray-400 dark:placeholder:text-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Transaction"}
            </button>
          </form>
        </div>
      </div>
    );
  }