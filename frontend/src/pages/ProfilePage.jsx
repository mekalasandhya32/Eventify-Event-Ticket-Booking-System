import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { authApi, bookingsApi, errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatPrice, initials } from "../utils/format";

const input =
  "mt-1 w-full rounded-xl border border-ink/15 bg-white px-4 py-2.5 transition-shadow focus:border-stub focus:shadow-[0_0_0_4px_rgb(36_71_255/0.12)]";

function StatCard({ icon, value, label, tone }) {
  return (
    <div className={`rounded-2xl bg-gradient-to-br ${tone} p-4 text-white shadow-md transition-transform hover:-translate-y-1`}>
      <p className="text-2xl">{icon}</p>
      <p className="mt-1 font-display text-2xl font-extrabold">{value}</p>
      <p className="text-xs text-white/80">{label}</p>
    </div>
  );
}

export default function ProfilePage() {
  const { user, isAdmin, updateUser } = useAuth();
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [name, setName] = useState(user.name);
  const [savingName, setSavingName] = useState(false);
  const [pw, setPw] = useState({ current: "", next: "" });
  const [pwError, setPwError] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    bookingsApi.mine().then(setBookings).catch(() => {});
  }, []);

  const confirmed = bookings.filter((b) => b.status === "confirmed");
  const cancelled = bookings.filter((b) => b.status === "cancelled");
  const spent = confirmed.reduce((sum, b) => sum + Number(b.total_price), 0);
  const tickets = confirmed.reduce((sum, b) => sum + b.tickets, 0);

  const saveName = async (e) => {
    e.preventDefault();
    setSavingName(true);
    try {
      updateUser(await authApi.updateProfile(name));
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSavingName(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setSavingPw(true);
    setPwError("");
    try {
      await authApi.changePassword(pw.current, pw.next);
      setPw({ current: "", next: "" });
      toast.success("Password changed.");
    } catch (err) {
      setPwError(errorMessage(err));
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <>
      <section className="fade-up flex flex-col items-center gap-5 rounded-3xl bg-white p-6 shadow-sm sm:flex-row sm:p-8">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-flare via-fuchsia-500 to-violet-600 font-display text-3xl font-extrabold text-white shadow-lg ring-4 ring-white">
          {initials(user.name)}
        </div>
        <div className="text-center sm:text-left">
          <h1 className="font-display text-3xl font-extrabold">{user.name}</h1>
          <p className="text-ink/60">{user.email}</p>
          <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-extrabold uppercase ${isAdmin ? "bg-amber-400 text-ink" : "bg-indigo-100 text-indigo-700"}`}>
            {isAdmin ? "⚙️ Administrator" : "👤 Member"}
          </span>
        </div>
        {isAdmin && (
          <Link to="/admin" className="rounded-full bg-gradient-to-r from-stub to-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg hover:shadow-xl sm:ml-auto">
            Manage events →
          </Link>
        )}
      </section>

      <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { icon: "🎫", value: tickets, label: "tickets booked", tone: "from-stub to-blue-600" },
          { icon: "✅", value: confirmed.length, label: "active bookings", tone: "from-emerald-500 to-teal-600" },
          { icon: "🚫", value: cancelled.length, label: "cancelled", tone: "from-slate-500 to-slate-700" },
          { icon: "💸", value: formatPrice(spent), label: "total spent", tone: "from-fuchsia-500 to-violet-600" },
        ].map((s, i) => (
          <div key={s.label} className="fade-up" style={{ animationDelay: `${i * 80}ms` }}><StatCard {...s} /></div>
        ))}
      </section>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <form onSubmit={saveName} className="fade-up rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold">Edit profile</h2>
          <label className="mt-4 block text-sm font-medium">Full name
            <input required className={input} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="mt-3 block text-sm font-medium">Email
            <input disabled className={`${input} cursor-not-allowed bg-paper text-ink/50`} value={user.email} />
          </label>
          <button disabled={savingName || name.trim() === user.name}
            className="mt-5 rounded-full bg-stub px-6 py-2.5 text-sm font-bold text-white hover:bg-stub-dark disabled:opacity-40">
            {savingName ? "Saving…" : "Save changes"}
          </button>
        </form>

        <form onSubmit={savePassword} className="fade-up rounded-3xl bg-white p-6 shadow-sm" style={{ animationDelay: "100ms" }}>
          <h2 className="font-display text-xl font-bold">Change password</h2>
          <label className="mt-4 block text-sm font-medium">Current password
            <input type="password" required autoComplete="current-password" className={input} value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
          </label>
          <label className="mt-3 block text-sm font-medium">New password
            <input type="password" required minLength={8} autoComplete="new-password" className={input} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
            <span className="text-xs text-ink/50">At least 8 characters.</span>
          </label>
          {pwError && <p role="alert" className="mt-3 rounded-lg bg-flare/10 px-3 py-2 text-sm font-medium text-flare">{pwError}</p>}
          <button disabled={savingPw} className="mt-5 rounded-full bg-ink px-6 py-2.5 text-sm font-bold text-white hover:bg-ink/85 disabled:opacity-40">
            {savingPw ? "Updating…" : "Update password"}
          </button>
        </form>
      </div>
    </>
  );
}
