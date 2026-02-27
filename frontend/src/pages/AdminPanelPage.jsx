import { useEffect, useState } from "react";
import TransactionTable from "../components/trading/TransactionTable";
import api from "../services/api";

function AdminPanelPage() {
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState("");

  const fetchPending = async () => {
    try {
      setError("");
      const { data } = await api.get("/transactions/admin/pending");
      setTransactions(data.transactions || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load pending transactions.");
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const onApprove = async (id) => {
    try {
      await api.patch(`/transactions/admin/${id}/review`, { decision: "approve" });
      await fetchPending();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to approve transaction.");
    }
  };

  const onReject = async (id) => {
    try {
      await api.patch(`/transactions/admin/${id}/review`, { decision: "reject" });
      await fetchPending();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reject transaction.");
    }
  };

  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-6">
        <h1 className="text-2xl font-bold">Admin Panel</h1>
        <p className="text-sm text-slate-500">Review and process pending trade requests.</p>
      </div>
      {error ? <p className="rounded bg-rose-100 p-2 text-sm text-rose-700">{error}</p> : null}
      <TransactionTable transactions={transactions} actions={{ onApprove, onReject }} />
    </section>
  );
}

export default AdminPanelPage;

