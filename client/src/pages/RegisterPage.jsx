import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { showToast } from "../utils/toast";

const INPUT_CLS =
  "sl-input mt-1.5 w-full rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2.5 text-sm text-[#09090B] placeholder-[#52525B]/60 transition focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-white/[0.08] dark:bg-[#18181C] dark:text-[#FAFAFA] dark:placeholder-[#A1A1AA]/50 dark:focus:border-[#3B82F6]";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(name, email, password);
      showToast("Account created! Welcome to SeatLock.", "success");
      navigate("/");
    } catch (err) {
      showToast(err.response?.data?.message || "Registration failed.", "error");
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
            Create your account
          </h1>
          <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
            Book live events with atomic seat holds
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-[#09090B] dark:text-[#FAFAFA]">
              Full Name
            </label>
            <input
              id="reg-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              enterKeyHint="next"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jordan Lee"
              className={INPUT_CLS}
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-[#09090B] dark:text-[#FAFAFA]">
              Email Address
            </label>
            <input
              id="reg-email"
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
              Enter a valid email address.
            </p>
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-[#09090B] dark:text-[#FAFAFA]">
              Password (minimum 6 characters)
            </label>
            <div className="relative">
              <input
                id="reg-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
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
            <p className="sl-error-msg mt-1 text-xs text-rose-500">
              Password must be at least 6 characters.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1D4ED8] disabled:opacity-50 dark:bg-[#3B82F6] dark:hover:bg-[#2563EB]"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Account
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#52525B] dark:text-[#A1A1AA]">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-[#2563EB] hover:underline dark:text-[#3B82F6]">
            Sign in
          </Link>
        </p>
      </motion.div>
    </main>
  );
}
