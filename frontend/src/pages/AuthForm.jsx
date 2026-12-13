export const inputClass =
  "mt-1 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 transition-shadow focus:border-stub focus:shadow-[0_0_0_4px_rgb(36_71_255/0.12)]";

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="pop-in mx-auto mt-6 grid max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">
      <div className="animated-gradient relative hidden overflow-hidden bg-gradient-to-br from-stub via-violet-600 to-fuchsia-600 p-10 text-white md:flex md:flex-col md:justify-between">
        <span className="float absolute -right-6 top-10 text-7xl opacity-30">🎟️</span>
        <span className="float absolute bottom-24 left-6 text-5xl opacity-30" style={{ animationDelay: "-3s" }}>🎵</span>
        <span className="float absolute right-16 bottom-10 text-6xl opacity-30" style={{ animationDelay: "-5s" }}>🎭</span>
        <p className="relative font-display text-4xl font-extrabold leading-tight">Your seat is waiting.</p>
        <p className="relative text-white/85">Browse concerts, conferences, matches and plays, and book in a couple of taps.</p>
      </div>
      <div className="p-8 sm:p-10">
        <h1 className="font-display text-3xl font-extrabold">{title}</h1>
        <p className="mb-6 mt-1 text-sm text-ink/60">{subtitle}</p>
        {children}
        <p className="mt-6 text-sm text-ink/60">{footer}</p>
      </div>
    </div>
  );
}
