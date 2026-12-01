import { createContext, useCallback, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);
const STORAGE_KEY = "seatlock_theme";

const getSystemDark = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;

const readSavedTheme = () => {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === "light" || val === "dark" ? val : null;
  } catch {
    return null;
  }
};

export const ThemeProvider = ({ children }) => {
  const [override, setOverride] = useState(readSavedTheme);
  const [systemDark, setSystemDark] = useState(getSystemDark);

  const isDark = override ? override === "dark" : systemDark;
  const theme = isDark ? "dark" : "light";

  // Keep <html> class and <meta name="color-scheme"> synchronized with theme state
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute("content", override ?? "light dark");
    }
  }, [isDark, override]);

  // Listen to OS preference changes and cross-tab localStorage updates
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onMediaChange = (e) => setSystemDark(e.matches);
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) setOverride(readSavedTheme());
    };

    mq.addEventListener("change", onMediaChange);
    window.addEventListener("storage", onStorage);
    return () => {
      mq.removeEventListener("change", onMediaChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    const nextDark = !isDark;
    const nextTheme = nextDark ? "dark" : "light";
    const matchesSystem = nextDark === getSystemDark();

    try {
      if (matchesSystem) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, nextTheme);
      }
    } catch {
      // Continue updating in-memory theme even if storage is blocked
    }

    setOverride(matchesSystem ? null : nextTheme);
  }, [isDark]);

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
