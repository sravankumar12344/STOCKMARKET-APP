function ChartComponent({ data = [] }) {
  if (!data.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
        No historical data available.
      </div>
    );
  }

  const width = 800;
  const height = 260;
  const padding = 24;
  const prices = data.map((item) => item.close);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const range = maxPrice - minPrice || 1;

  const points = data
    .map((item, index) => {
      const x = padding + (index / Math.max(data.length - 1, 1)) * (width - padding * 2);
      const y = height - padding - ((item.close - minPrice) / range) * (height - padding * 2);
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h3 className="mb-3 text-sm font-semibold text-slate-500">Closing Price Trend</h3>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-56 w-full">
        <polyline fill="none" stroke="#0f766e" strokeWidth="3" points={points} />
      </svg>
      <div className="mt-2 flex justify-between text-xs text-slate-500">
        <span>{data[0]?.date}</span>
        <span>{data[data.length - 1]?.date}</span>
      </div>
    </div>
  );
}

export default ChartComponent;

