import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ChartComponent from "../components/stock/ChartComponent";
import api from "../services/api";

function StockDetailsPage() {
  const { symbol } = useParams();
  const [days, setDays] = useState(7);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get(`/stocks/history/${symbol}`, { params: { days } });
        setData(response.data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load stock history.");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [symbol, days]);

  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-6">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold">{symbol}</h1>
            <p className="text-sm text-slate-500">Detailed stock insights</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setDays(7)}
              className={`rounded px-3 py-1 text-sm ${days === 7 ? "bg-brand-700 text-white" : "border border-slate-300 dark:border-slate-700"}`}
            >
              7D
            </button>
            <button
              type="button"
              onClick={() => setDays(30)}
              className={`rounded px-3 py-1 text-sm ${days === 30 ? "bg-brand-700 text-white" : "border border-slate-300 dark:border-slate-700"}`}
            >
              30D
            </button>
          </div>
        </div>
      </div>

      {error ? <p className="rounded bg-rose-100 p-2 text-sm text-rose-700">{error}</p> : null}
      {loading ? <p>Loading data...</p> : null}

      {data ? (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            <Metric title="Current" value={`$${data.currentPrice}`} />
            <Metric title="High" value={`$${data.high}`} />
            <Metric title="Low" value={`$${data.low}`} />
            <Metric title="Prev Close" value={`$${data.previousClose}`} />
            <Metric title="Change" value={`${data.percentChange}%`} />
          </div>
          <ChartComponent data={data.history} />
        </>
      ) : null}
    </section>
  );
}

function Metric({ title, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <p className="text-xs uppercase tracking-wide text-slate-500">{title}</p>
      <p className="mt-2 text-lg font-semibold">{value}</p>
    </div>
  );
}

export default StockDetailsPage;

