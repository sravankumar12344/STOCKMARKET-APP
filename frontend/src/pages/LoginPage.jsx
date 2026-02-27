import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import LoginForm from "../components/auth/LoginForm";
import { useAuth } from "../context/AuthContext";

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (payload) => {
    try {
      setLoading(true);
      setError("");
      await login(payload);
      const nextPath = location.state?.from || "/dashboard";
      navigate(nextPath, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto mt-12 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h1 className="mb-1 text-2xl font-bold">Welcome back</h1>
      <p className="mb-6 text-sm text-slate-500">Sign in to your trading dashboard.</p>
      {error ? <p className="mb-4 rounded bg-rose-100 p-2 text-sm text-rose-700">{error}</p> : null}
      <LoginForm onSubmit={onSubmit} loading={loading} />
      <p className="mt-4 text-sm text-slate-500">
        No account?{" "}
        <Link to="/signup" className="font-semibold text-brand-700 dark:text-brand-50">
          Create one
        </Link>
      </p>
    </section>
  );
}

export default LoginPage;

