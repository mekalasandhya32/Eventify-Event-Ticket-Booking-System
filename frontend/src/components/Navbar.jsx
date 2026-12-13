import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { initials } from "../utils/format";

const linkClass = ({ isActive }) =>
  `rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
    isActive ? "bg-white text-ink shadow" : "text-white/80 hover:bg-white/15 hover:text-white"
  }`;

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-ink via-[#1b1f4d] to-[#2a1b5e] text-white shadow-lg">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="font-display text-2xl font-extrabold tracking-tight transition-transform hover:scale-105">
          🎟️ Stub<span className="text-flare">ly</span>
        </Link>

        <button className="rounded-lg border border-white/30 px-3 py-1 text-sm sm:hidden" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? "Close" : "Menu"}
        </button>

        <nav
          className={`${open ? "fade-in flex" : "hidden"} absolute left-0 right-0 top-full flex-col gap-1 bg-ink px-4 pb-4 sm:static sm:flex sm:flex-row sm:items-center sm:bg-transparent sm:p-0`}
          onClick={() => setOpen(false)}
        >
          {user ? (
            <>
              <NavLink to="/" end className={linkClass}>Events</NavLink>
              <NavLink to="/bookings" className={linkClass}>My bookings</NavLink>
              {isAdmin && <NavLink to="/admin" className={linkClass}>⚙️ Manage events</NavLink>}
              <NavLink to="/profile" className="ml-0 flex items-center gap-2 rounded-full py-1 pl-1 pr-3 hover:bg-white/15 sm:ml-2" title="Your profile">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-flare to-fuchsia-500 text-xs font-extrabold">
                  {initials(user.name)}
                </span>
                <span className="text-sm font-medium">{user.name.split(" ")[0]}</span>
                {isAdmin && <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase text-ink">Admin</span>}
              </NavLink>
              <button onClick={handleLogout} className="rounded-full border border-white/30 px-3 py-1.5 text-sm hover:bg-white hover:text-ink">
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Log in</NavLink>
              <Link to="/register" className="rounded-full bg-flare px-4 py-1.5 text-sm font-bold text-white hover:brightness-110">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
