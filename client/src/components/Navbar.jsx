import { motion } from "framer-motion";
import { LogOut, Moon, ShieldCheck, Sun, Ticket } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import Logo from "./Logo";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? "bg-blue-600/10 text-[#2563EB] dark:bg-blue-500/15 dark:text-[#3B82F6]"
        : "text-[#52525B] hover:bg-zinc-100 hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-white/[0.06] dark:hover:text-[#FAFAFA]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/75 backdrop-blur-xl transition-colors dark:border-white/[0.08] dark:bg-[#09090B]/75">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="focus:outline-none">
          <Logo />
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-2">
          <NavLink to="/" end className={linkClass}>
            Events
          </NavLink>

          {user && (
            <NavLink to="/bookings" className={linkClass}>
              <span className="inline-flex items-center gap-1.5">
                <Ticket className="h-4 w-4" />
                <span className="hidden xs:inline sm:inline">My Bookings</span>
              </span>
            </NavLink>
          )}

          {user?.role === "admin" && (
            <NavLink to="/admin" className={linkClass}>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                Admin
              </span>
            </NavLink>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to Editorial Daylight" : "Switch to Obsidian Carbon"}
            className="relative ml-1 flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-white text-[#52525B] transition hover:border-zinc-300 hover:text-[#09090B] dark:border-white/[0.08] dark:bg-[#121215] dark:text-[#A1A1AA] dark:hover:border-white/20 dark:hover:text-[#FAFAFA]"
          >
            <motion.span
              animate={{ opacity: isDark ? 1 : 0, rotate: isDark ? 0 : 90, scale: isDark ? 1 : 0.5 }}
              transition={{ duration: 0.2 }}
              className="absolute flex items-center justify-center"
            >
              <Sun className="h-4 w-4 text-amber-400" />
            </motion.span>
            <motion.span
              animate={{ opacity: isDark ? 0 : 1, rotate: isDark ? -90 : 0, scale: isDark ? 0.5 : 1 }}
              transition={{ duration: 0.2 }}
              className="absolute flex items-center justify-center"
            >
              <Moon className="h-4 w-4 text-[#2563EB]" />
            </motion.span>
          </button>

          {user ? (
            <div className="ml-1.5 flex items-center gap-2 border-l border-zinc-200 pl-2.5 dark:border-white/[0.08]">
              <div className="hidden text-right sm:block">
                <p className="text-xs font-semibold text-[#09090B] dark:text-[#FAFAFA]">{user.name}</p>
                <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#2563EB] dark:text-[#3B82F6]">
                  {user.role}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#52525B] transition hover:border-zinc-300 hover:text-[#09090B] dark:border-white/[0.08] dark:bg-[#121215] dark:text-[#A1A1AA] dark:hover:border-white/20 dark:hover:text-[#FAFAFA]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="ml-1.5 flex items-center gap-1.5">
              <Link
                to="/login"
                className="rounded-xl px-3 py-1.5 text-sm font-medium text-[#52525B] transition hover:bg-zinc-100 hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-white/[0.06] dark:hover:text-[#FAFAFA]"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-[#2563EB] px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB]"
              >
                Get Started
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
