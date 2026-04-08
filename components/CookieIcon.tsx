"use client";

import { motion } from "framer-motion";
import { useId } from "react";
import { useCountUp } from "@/hooks/useCountUp";

const COLORS = {
  protein: "var(--macro-protein)",
  fat: "var(--macro-fat)",
  carbs: "var(--macro-carbs)",
  sugar: "var(--macro-sugar)",
} as const;

export function CookieIcon({
  label,
  value,
  macro,
  delay = 0,
}: {
  label: string;
  value: number;
  macro: keyof typeof COLORS;
  delay?: number;
}) {
  const fill = COLORS[macro];
  const fid = useId().replace(/:/g, "");
  const display = useCountUp(value, 600);
  return (
    <motion.div
      animate={{ y: [0, -2, 0] }}
      transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay }}
      className="flex flex-col items-center gap-1.5"
    >
      <svg viewBox="0 0 120 120" className="h-28 w-28" style={{ filter: "drop-shadow(0 4px 12px rgba(90,74,82,0.08))" }}>
        <defs>
          <filter id={`shadow-${fid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodOpacity="0.12" />
          </filter>
        </defs>
        <path
          filter={`url(#shadow-${fid})`}
          fill={fill}
          stroke="var(--pink-200)"
          strokeWidth="1.25"
          d="M60 8 C88 8 110 28 112 52 C114 72 100 92 78 104 C58 114 34 108 20 88 C6 68 10 40 28 24 C36 16 48 10 60 8 Z"
        />
        <circle cx="42" cy="48" r="3.5" fill="var(--brown)" opacity="0.22" />
        <circle cx="72" cy="40" r="3" fill="var(--brown)" opacity="0.18" />
        <circle cx="58" cy="68" r="2.5" fill="var(--brown)" opacity="0.16" />
        <circle cx="82" cy="72" r="2" fill="var(--brown)" opacity="0.14" />
        <text
          x="60"
          y="58"
          textAnchor="middle"
          className="fill-[var(--brown)] font-[family-name:var(--font-serif)] text-[21px] font-semibold"
        >
          {Math.round(display)}g
        </text>
      </svg>
      <span className="text-center text-[11px] font-medium uppercase tracking-wide text-[var(--brown-muted)]">
        {label}
      </span>
    </motion.div>
  );
}
