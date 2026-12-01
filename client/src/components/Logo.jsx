import { useId } from "react";

// Minimal geometric SeatLock emblem: obsidian-cobalt glass badge with symmetrical interlocking S-lock ribbons & emerald core
export default function Logo({ showWordmark = true, size = "md" }) {
  const uid = useId().replace(/:/g, "");
  const svgSize = size === "lg" ? "h-11 w-11" : "h-9 w-9";
  const textSize = size === "lg" ? "text-[22px]" : "text-[18px]";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className={`${svgSize} shrink-0 drop-shadow-[0_4px_12px_rgba(37,99,235,0.28)]`}
      >
        <defs>
          <linearGradient id={`${uid}-vessel`} x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="50%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#09090B" />
          </linearGradient>
          <radialGradient id={`${uid}-bloom`} cx="28%" cy="22%" r="72%">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.65" />
            <stop offset="60%" stopColor="#2563EB" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-rim`} x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id={`${uid}-top`} x1="12" y1="8" x2="25" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DBEAFE" />
          </linearGradient>
          <linearGradient id={`${uid}-bot`} x1="15" y1="16" x2="28" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <linearGradient id={`${uid}-core`} x1="18" y1="18" x2="22" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>

        {/* Obsidian-cobalt faceted glass vessel */}
        <rect x="1.5" y="1.5" width="37" height="37" rx="11.5" fill={`url(#${uid}-vessel)`} />
        <rect x="1.5" y="1.5" width="37" height="37" rx="11.5" fill={`url(#${uid}-bloom)`} />
        <rect x="1.5" y="1.5" width="37" height="37" rx="11.5" stroke={`url(#${uid}-rim)`} strokeWidth="1.25" />

        {/* Upper-left interlocking seat-lock ribbon */}
        <path
          d="M25.6 12.6C25.2 10.1 22.8 8.4 19.6 8.4C15.1 8.4 12.2 11.3 12.2 15.7V19.6C12.2 21.8 13.7 23.2 16 23.2H21.2"
          stroke={`url(#${uid}-top)`}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Lower-right 180-deg symmetrical interlocking ribbon */}
        <path
          d="M14.4 27.4C14.8 29.9 17.2 31.6 20.4 31.6C24.9 31.6 27.8 28.7 27.8 24.3V20.4C27.8 18.2 26.3 16.8 24 16.8H18.8"
          stroke={`url(#${uid}-bot)`}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Centered emerald security-lock core */}
        <circle cx="20" cy="20" r="2.2" fill={`url(#${uid}-core)`} />
      </svg>

      {showWordmark && (
        <span className={`font-display ${textSize} font-extrabold tracking-[-0.03em] text-[#09090B] dark:text-[#FAFAFA]`}>
          Seat<span className="text-[#2563EB] dark:text-[#3B82F6]">Lock</span>
        </span>
      )}
    </span>
  );
}
