import { useEffect, useState } from "react";
import TransactionTable from "../components/trading/TransactionTable";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function UserPanelPage() {
  const [transactions, setTransactions] = useState([]);
  const [tradeForm, setTradeForm] = useState({
    type: "buy",
    stockSymbol: "AAPL",
    quantity: 1,
    price: 100,
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { user, refreshUser } = useAuth();

  const fetchTransactions = async () => {
    try {
      const { data } = await api.get("/transactions/me");
      setTransactions(data.transactions || []);
      await refreshUser();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load transactions.");
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setTradeForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSubmitting(true);
      setError("");
      await api.post("/transactions", {
        ...tradeForm,
        quantity: Number(tradeForm.quantity),
        price: Number(tradeForm.price),
      });
      await fetchTransactions();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit transaction.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-6">
        <h1 className="text-2xl font-bold">User Trading Panel</h1>
        <p className="mt-1 text-sm text-slate-500">Submit buy/sell requests for admin approval.</p>
        <p className="mt-2 inline-block rounded bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
          Balance: ${Number(user?.cashBalance || 0).toLocaleString()}
        </p>
        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
          <select
            name="type"
            value={tradeForm.type}
            onChange={handleChange}
            className="rounded border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="buy">Buy</option>
            <option value="sell">Sell</option>
          </select>
          <input
            name="stockSymbol"
            value={tradeForm.stockSymbol}
            onChange={(e) =>
              setTradeForm((prev) => ({ ...prev, stockSymbol: e.target.value.toUpperCase() }))
            }
            className="rounded border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            placeholder="Symbol"
          />
          <input
            name="quantity"
            type="number"
            min="1"
            value={tradeForm.quantity}
            onChange={handleChange}
            className="rounded border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            value={tradeForm.price}
            onChange={handleChange}
            className="rounded border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
          />
          <button
            type="submit"
            disabled={submitting}
            className="md:col-span-4 rounded bg-brand-700 px-4 py-2 font-semibold text-white hover:bg-brand-900 disabled:opacity-70"
          >
            {submitting ? "Submitting..." : "Submit Transaction"}
          </button>
        </form>
        {error ? <p className="mt-3 rounded bg-rose-100 p-2 text-sm text-rose-700">{error}</p> : null}
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Transaction History</h2>
        <TransactionTable transactions={transactions} />
      </div>
    </section>
  );
}

export default UserPanelPage;
