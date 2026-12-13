import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import AuthShell, { inputClass } from "./AuthForm";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await register(form.name, form.email, form.password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="It takes less than a minute."
      footer={<>Already registered? <Link to="/login" className="font-bold text-stub">Log in</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-medium">Full name
          <input required autoComplete="name" className={inputClass} value={form.name} onChange={set("name")} />
        </label>
        <label className="block text-sm font-medium">Email
          <input type="email" required autoComplete="email" className={inputClass} value={form.email} onChange={set("email")} />
        </label>
        <label className="block text-sm font-medium">Password
          <input type="password" required minLength={8} autoComplete="new-password" className={inputClass} value={form.password} onChange={set("password")} />
          <span className="text-xs text-ink/50">At least 8 characters.</span>
        </label>
        {error && <p role="alert" className="rounded-lg bg-flare/10 px-3 py-2 text-sm font-medium text-flare">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-gradient-to-r from-stub to-violet-600 py-3 font-bold text-white shadow-lg hover:shadow-xl hover:brightness-110 disabled:opacity-60">
          {busy ? "Creating account…" : "Sign up"}
        </button>
      </form>
    </AuthShell>
  );
}
