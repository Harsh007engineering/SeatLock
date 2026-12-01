import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2, Shield, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { showToast } from "../utils/toast";

const INPUT_CLS =
  "sl-input mt-1.5 w-full rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2.5 text-sm text-[#09090B] placeholder-[#52525B]/60 transition focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-white/[0.08] dark:bg-[#18181C] dark:text-[#FAFAFA] dark:placeholder-[#A1A1AA]/50 dark:focus:border-[#3B82F6]";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.name}!`, "success");
      navigate(user.role === "admin" ? "/admin" : "/");
    } catch (err) {
      showToast(err.response?.data?.message || "Sign in failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-dot-grid px-4 py-12 sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(37,99,235,0.12),transparent_60%)] dark:bg-[radial-gradient(circle_at_50%_20%,rgba(59,130,246,0.16),transparent_60%)]" />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="relative w-full max-w-md rounded-2xl border border-[#E4E4E7] bg-white/85 p-7 shadow-editorial backdrop-blur-xl sm:p-8 dark:border-white/[0.08] dark:bg-[#121215]/85 dark:shadow-none"
      >
        <div className="mb-6 flex flex-col items-center text-center">
          <Logo size="lg" />
          <h1 className="font-display mt-5 text-2xl font-bold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
            Sign in to lock seats atomically and manage passes
          </p>
        </div>

        {/* One-click demo credential pills */}
        <div className="mb-6 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setEmail("user@seatlock.dev");
              setPassword("user123");
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-blue-600/20 bg-blue-600/10 px-3 py-2 text-xs font-semibold text-[#2563EB] transition hover:bg-blue-600/15 dark:border-blue-400/25 dark:bg-blue-500/15 dark:text-[#3B82F6]"
          >
            <User className="h-3.5 w-3.5" />
            Demo User
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail("admin@seatlock.dev");
              setPassword("admin123");
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
          >
            <Shield className="h-3.5 w-3.5" />
            Demo Admin
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#09090B] dark:text-[#FAFAFA]">
              Email Address
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              required
              spellCheck={false}
              autoComplete="username"
              enterKeyHint="next"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={INPUT_CLS}
            />
            <p className="sl-error-msg mt-1 text-xs text-rose-500">
              Please enter a valid email address.
            </p>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#09090B] dark:text-[#FAFAFA]">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                enterKeyHint="done"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`${INPUT_CLS} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-[calc(50%+3px)] -translate-y-1/2 rounded-lg p-1 text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1D4ED8] disabled:opacity-50 dark:bg-[#3B82F6] dark:hover:bg-[#2563EB]"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign In
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#52525B] dark:text-[#A1A1AA]">
          New to SeatLock?{" "}
          <Link to="/register" className="font-semibold text-[#2563EB] hover:underline dark:text-[#3B82F6]">
            Create an account
          </Link>
        </p>
      </motion.div>
    </main>
  );
}
