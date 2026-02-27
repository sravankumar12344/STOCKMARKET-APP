function statusBadge(status) {
  const value = String(status || "").toLowerCase();
  if (value === "approved") return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300";
  if (value === "rejected") return "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300";
  return "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300";
}

function TransactionTable({ transactions = [], actions }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
          <tr>
            <th className="px-4 py-3">Symbol</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3">Qty</th>
            <th className="px-4 py-3">Price</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Date</th>
            {actions ? <th className="px-4 py-3">Actions</th> : null}
          </tr>
        </thead>
        <tbody>
          {transactions.map((item) => (
            <tr key={item._id} className="border-b border-slate-100 dark:border-slate-800">
              <td className="px-4 py-3 font-semibold">{item.stockSymbol}</td>
              <td className="px-4 py-3 uppercase">{item.type}</td>
              <td className="px-4 py-3">{item.quantity}</td>
              <td className="px-4 py-3">${item.price}</td>
              <td className="px-4 py-3">
                <span className={`rounded px-2 py-1 text-xs font-semibold ${statusBadge(item.status)}`}>
                  {item.status}
                </span>
              </td>
              <td className="px-4 py-3">{new Date(item.createdAt).toLocaleString()}</td>
              {actions ? (
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => actions.onApprove(item._id)}
                      className="rounded bg-emerald-600 px-2 py-1 text-xs font-medium text-white"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => actions.onReject(item._id)}
                      className="rounded bg-rose-600 px-2 py-1 text-xs font-medium text-white"
                    >
                      Reject
                    </button>
                  </div>
                </td>
              ) : null}
            </tr>
          ))}
          {!transactions.length && (
            <tr>
              <td colSpan={actions ? 7 : 6} className="px-4 py-6 text-center text-slate-500">
                No transactions found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionTable;

