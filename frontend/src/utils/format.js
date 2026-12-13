export const formatPrice = (value) => {
  const n = Number(value);
  return n === 0 ? "Free" : `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
};

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

export const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

export const formatDateTime = (iso) => `${formatDate(iso)}, ${formatTime(iso)}`;

/** ISO string -> value for <input type="datetime-local"> (in the browser's timezone). */
export const toLocalInput = (iso) => {
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export const CATEGORIES = ["concert", "conference", "sports", "theatre"];

/** Colour + icon per category. Full class names are written out so Tailwind can see them. */
export const CATEGORY_THEME = {
  concert: { icon: "🎵", pill: "bg-fuchsia-100 text-fuchsia-700", grad: "from-fuchsia-600 to-violet-600", tile: "from-fuchsia-500 to-violet-600" },
  conference: { icon: "💡", pill: "bg-sky-100 text-sky-700", grad: "from-sky-500 to-blue-700", tile: "from-sky-400 to-blue-600" },
  sports: { icon: "🏆", pill: "bg-emerald-100 text-emerald-700", grad: "from-emerald-500 to-teal-700", tile: "from-emerald-400 to-teal-600" },
  theatre: { icon: "🎭", pill: "bg-rose-100 text-rose-700", grad: "from-rose-500 to-orange-500", tile: "from-rose-400 to-orange-500" },
};
const DEFAULT_THEME = { icon: "🎟️", pill: "bg-indigo-100 text-indigo-700", grad: "from-indigo-500 to-blue-700", tile: "from-indigo-400 to-blue-600" };
export const themeFor = (category) => CATEGORY_THEME[category?.toLowerCase()] || DEFAULT_THEME;

export const initials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
