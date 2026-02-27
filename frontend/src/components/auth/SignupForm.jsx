import { useState } from "react";

function SignupForm({ onSubmit, loading }) {
  const [form, setForm] = useState({ username: "", email: "", password: "" });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="username" className="mb-1 block text-sm font-medium">
          Username
        </label>
        <input
          id="username"
          name="username"
          type="text"
          required
          value={form.username}
          onChange={handleChange}
          className="w-full rounded border border-slate-300 bg-white px-3 py-2 outline-none ring-brand-500 focus:ring-2 dark:border-slate-700 dark:bg-slate-950"
        />
      </div>
      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          value={form.email}
          onChange={handleChange}
          className="w-full rounded border border-slate-300 bg-white px-3 py-2 outline-none ring-brand-500 focus:ring-2 dark:border-slate-700 dark:bg-slate-950"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          value={form.password}
          onChange={handleChange}
          className="w-full rounded border border-slate-300 bg-white px-3 py-2 outline-none ring-brand-500 focus:ring-2 dark:border-slate-700 dark:bg-slate-950"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded bg-brand-700 px-4 py-2 font-semibold text-white hover:bg-brand-900 disabled:opacity-70"
      >
        {loading ? "Creating account..." : "Sign Up"}
      </button>
    </form>
  );
}

export default SignupForm;

