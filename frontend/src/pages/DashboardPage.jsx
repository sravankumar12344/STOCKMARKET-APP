import { useState } from "react";
import { useNavigate } from "react-router-dom";
import StockCard from "../components/stock/StockCard";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function DashboardPage() {
  const [symbol, setSymbol] = useState("AAPL");
  const [stocks, setStocks] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [tradeForm, setTradeForm] = useState({
    type: "buy",
    stockSymbol: "AAPL",
    quantity: 1,
    price: 100,
  });
  const [tradeSubmitting, setTradeSubmitting] = useState(false);
  const [tradeMessage, setTradeMessage] = useState("");
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const fetchStock = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get(`/stocks/search/${symbol}`);
      const quote = data.data;
      setTradeForm((prev) => ({
        ...prev,
        stockSymbol: quote.symbol,
        price: quote.currentPrice || prev.price,
      }));
      setStocks((prev) => {
        const exists = prev.find((item) => item.symbol === quote.symbol);
        if (exists) return prev.map((item) => (item.symbol === quote.symbol ? quote : item));
        return [quote, ...prev].slice(0, 8);
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch stock.");
    } finally {
      setLoading(false);
    }
  };

  const handleTradeChange = (event) => {
    const { name, value } = event.target;
    setTradeForm((prev) => ({
      ...prev,
      [name]:
        name === "stockSymbol"
          ? value.toUpperCase()
          : value,
    }));
  };

  const submitTrade = async (event) => {
    event.preventDefault();
    try {
      setTradeSubmitting(true);
      setTradeMessage("");
      await api.post("/transactions", {
        type: tradeForm.type,
        stockSymbol: tradeForm.stockSymbol,
        quantity: Number(tradeForm.quantity),
        price: Number(tradeForm.price),
      });
      await refreshUser();
      setTradeMessage(
        `${tradeForm.type.toUpperCase()} request submitted and is pending admin approval.`
      );
    } catch (err) {
      setTradeMessage(
        err.response?.data?.message || "Failed to submit trade request."
      );
    } finally {
      setTradeSubmitting(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-6">
        <h1 className="text-2xl font-bold">Market Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Search stocks and submit buy/sell requests.</p>
        <p className="mt-2 inline-block rounded bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
          Balance: ${Number(user?.cashBalance || 0).toLocaleString()}
        </p>
        <form onSubmit={fetchStock} className="mt-4 flex flex-col gap-3 md:flex-row">
          <input
            value={symbol}
            onChange={(e) => setSymbol(e.target.value.toUpperCase())}
            placeholder="Enter symbol, e.g. TSLA"
            className="w-full rounded border border-slate-300 bg-white px-3 py-2 outline-none ring-brand-500 focus:ring-2 dark:border-slate-700 dark:bg-slate-950"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded bg-brand-700 px-4 py-2 font-semibold text-white hover:bg-brand-900 disabled:opacity-70"
          >
            {loading ? "Searching..." : "Search"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/user")}
            className="rounded border border-slate-300 px-4 py-2 dark:border-slate-700"
          >
            Go to User Panel
          </button>
        </form>
        {error ? <p className="mt-3 rounded bg-rose-100 p-2 text-sm text-rose-700">{error}</p> : null}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-6">
        <h2 className="text-xl font-semibold">Quick Trade</h2>
        <p className="mt-1 text-sm text-slate-500">
          Buy or sell directly from dashboard.
        </p>
        <form onSubmit={submitTrade} className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
          <select
            name="type"
            value={tradeForm.type}
            onChange={handleTradeChange}
            className="rounded border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="buy">Buy</option>
            <option value="sell">Sell</option>
          </select>
          <input
            name="stockSymbol"
            value={tradeForm.stockSymbol}
            onChange={handleTradeChange}
            placeholder="Symbol"
            className="rounded border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            name="quantity"
            type="number"
            min="1"
            value={tradeForm.quantity}
            onChange={handleTradeChange}
            className="rounded border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            value={tradeForm.price}
            onChange={handleTradeChange}
            className="rounded border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
          />
          <button
            type="submit"
            disabled={tradeSubmitting}
            className="md:col-span-4 rounded bg-brand-700 px-4 py-2 font-semibold text-white hover:bg-brand-900 disabled:opacity-70"
          >
            {tradeSubmitting ? "Submitting..." : "Submit Trade Request"}
          </button>
        </form>
        {tradeMessage ? (
          <p className="mt-3 rounded bg-slate-100 p-2 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-100">
            {tradeMessage}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {stocks.map((stock) => (
          <StockCard key={stock.symbol} stock={stock} />
        ))}
      </div>
    </section>
  );
}

export default DashboardPage;
