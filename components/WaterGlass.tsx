"use client";

import { motion } from "framer-motion";
import { useId } from "react";

export function WaterGlass({
  filled,
  onClick,
}: {
  filled: boolean;
  onClick: () => void;
}) {
  const clipId = useId().replace(/:/g, "");
  const gradId = `wg-${clipId}`;
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative h-[72px] w-[52px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink-300)]"
      aria-label={filled ? "Water glass, filled" : "Water glass, empty"}
    >
      <svg viewBox="0 0 60 90" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--water-light)" />
            <stop offset="55%" stopColor="var(--water-mid)" />
            <stop offset="100%" stopColor="var(--water-deep)" />
          </linearGradient>
          <clipPath id={clipId}>
            <motion.rect
              x="14"
              width="32"
              height="70"
              rx="2"
              initial={{ y: 80, height: 0 }}
              animate={{
                y: filled ? 18 : 80,
                height: filled ? 62 : 0,
              }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
            />
          </clipPath>
        </defs>
        <path
          d="M10 10 L15 80 H45 L50 10 Z"
          fill="none"
          stroke="var(--pink-200)"
          strokeWidth="1.75"
        />
        <g clipPath={`url(#${clipId})`}>
          <rect x="12" y="16" width="36" height="68" fill={`url(#${gradId})`} opacity={0.92} />
          <path
            d="M12 22 Q30 19 48 22"
            fill="none"
            stroke="white"
            strokeOpacity={0.35}
            strokeWidth="1.5"
          />
        </g>
      </svg>
    </button>
  );
}
