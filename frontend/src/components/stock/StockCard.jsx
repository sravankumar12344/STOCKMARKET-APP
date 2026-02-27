import { Link } from "react-router-dom";

function StockCard({ stock }) {
  const positive = (stock.percentChange || 0) >= 0;

  return (
    <Link
      to={`/stocks/${stock.symbol}`}
      className="block rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold">{stock.symbol}</h3>
          <p className="text-sm text-slate-500">Latest market quote</p>
        </div>
        <span
          className={`rounded px-2 py-1 text-xs font-semibold ${
            positive
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
              : "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
          }`}
        >
          {positive ? "+" : ""}
          {stock.percentChange}%
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
        <div>
          <p className="text-slate-500">Price</p>
          <p className="font-semibold">${stock.currentPrice}</p>
        </div>
        <div>
          <p className="text-slate-500">High</p>
          <p className="font-semibold">${stock.high}</p>
        </div>
        <div>
          <p className="text-slate-500">Low</p>
          <p className="font-semibold">${stock.low}</p>
        </div>
        <div>
          <p className="text-slate-500">Prev Close</p>
          <p className="font-semibold">${stock.previousClose}</p>
        </div>
      </div>
    </Link>
  );
}

export default StockCard;

