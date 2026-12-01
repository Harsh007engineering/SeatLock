import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

const STYLES = {
  success:
    "border-emerald-500/35 bg-white/95 text-emerald-950 dark:bg-[#121215]/95 dark:text-emerald-200",
  error:
    "border-rose-500/35 bg-white/95 text-rose-950 dark:bg-[#121215]/95 dark:text-rose-200",
  warning:
    "border-amber-500/35 bg-white/95 text-amber-950 dark:bg-[#121215]/95 dark:text-amber-200",
  info:
    "border-blue-500/35 bg-white/95 text-[#09090B] dark:bg-[#121215]/95 dark:text-[#FAFAFA]",
};

const ICON_COLORS = {
  success: "text-emerald-500",
  error: "text-rose-500",
  warning: "text-amber-500",
  info: "text-[#2563EB] dark:text-[#3B82F6]",
};

const ICONS = {
  success: CheckCircle2,
  error: AlertTriangle,
  warning: AlertTriangle,
  info: Info,
};

export default function ToastList() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const onToast = (e) => {
      const next = e.detail;
      setToasts((prev) => [...prev.slice(-3), next]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== next.id));
      }, 4200);
    };

    window.addEventListener("seatlock:toast", onToast);
    return () => window.removeEventListener("seatlock:toast", onToast);
  }, []);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = ICONS[toast.type] || Info;
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-editorial backdrop-blur-xl ${
                STYLES[toast.type] || STYLES.info
              }`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${ICON_COLORS[toast.type] || ICON_COLORS.info}`} />
              <p className="flex-1 leading-snug">{toast.message}</p>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                aria-label="Dismiss notification"
                className="rounded-lg p-0.5 text-[#52525B] transition hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
