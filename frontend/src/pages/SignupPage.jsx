import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SignupForm from "../components/auth/SignupForm";
import { useAuth } from "../context/AuthContext";

function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (payload) => {
    try {
      setLoading(true);
      setError("");
      await signup(payload);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto mt-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h1 className="mb-1 text-2xl font-bold">Create your account</h1>
      <p className="mb-6 text-sm text-slate-500">Start tracking and trading stocks.</p>
      {error ? <p className="mb-4 rounded bg-rose-100 p-2 text-sm text-rose-700">{error}</p> : null}
      <SignupForm onSubmit={onSubmit} loading={loading} />
      <p className="mt-4 text-sm text-slate-500">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-brand-700 dark:text-brand-50">
          Login
        </Link>
      </p>
    </section>
  );
}

export default SignupPage;

