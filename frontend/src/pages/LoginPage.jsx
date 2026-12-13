import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import AuthShell, { inputClass } from "./AuthForm";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(form.email, form.password);
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Log in" subtitle="Welcome back. Pick up where you left off."
      footer={<>New here? <Link to="/register" className="font-bold text-stub">Create an account</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-medium">Email
          <input type="email" required autoComplete="email" className={inputClass} value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label className="block text-sm font-medium">Password
          <input type="password" required autoComplete="current-password" className={inputClass} value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        {error && <p role="alert" className="rounded-lg bg-flare/10 px-3 py-2 text-sm font-medium text-flare">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-gradient-to-r from-stub to-violet-600 py-3 font-bold text-white shadow-lg hover:shadow-xl hover:brightness-110 disabled:opacity-60">
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>

      <div className="mt-6 rounded-2xl bg-paper p-4 text-xs text-ink/70">
        <p className="mb-2 font-bold uppercase tracking-wide text-ink/50">Demo accounts (click to fill)</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setForm({ email: "user@example.com", password: "User@12345" })}
            className="rounded-full bg-white px-3 py-1.5 font-bold text-stub shadow-sm hover:shadow-md">👤 User</button>
          <button type="button" onClick={() => setForm({ email: "admin@example.com", password: "Admin@12345" })}
            className="rounded-full bg-white px-3 py-1.5 font-bold text-fuchsia-700 shadow-sm hover:shadow-md">⚙️ Admin</button>
        </div>
      </div>
    </AuthShell>
  );
}
