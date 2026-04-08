"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import {
  addDays,
  formatPakistanShortDate,
  getPakistanTodayString,
} from "@/lib/date";

function labelFor(dateStr: string): string {
  const today = getPakistanTodayString();
  if (dateStr === today) return "Today";
  const yest = addDays(today, -1);
  if (dateStr === yest) return "Yesterday";
  return formatPakistanShortDate(dateStr);
}

export function DateCarousel({
  date,
  onChange,
}: {
  date: string;
  onChange: (d: string) => void;
}) {
  const todayPk = getPakistanTodayString();
  const days = [-3, -2, -1, 0, 1, 2, 3].map((d) => addDays(todayPk, d));

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2">
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onChange(addDays(date, -1))}
          className="rounded-full border border-[var(--pink-200)] bg-white p-2 text-[var(--brown)]"
          aria-label="Previous day"
        >
          <ChevronLeft className="h-5 w-5" />
        </motion.button>
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onChange(addDays(date, 1))}
          className="rounded-full border border-[var(--pink-200)] bg-white p-2 text-[var(--brown)]"
          aria-label="Next day"
        >
          <ChevronRight className="h-5 w-5" />
        </motion.button>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {days.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => onChange(d)}
            className={`shrink-0 rounded-[50px] border-2 px-4 py-2 text-sm font-medium transition ${
              d === date
                ? "border-[var(--pink-400)] bg-[var(--pink-100)] text-[var(--brown)]"
                : "border-transparent bg-white/60 text-[var(--brown)] hover:border-[var(--pink-200)]"
            }`}
          >
            {labelFor(d)}
          </button>
        ))}
      </div>
    </div>
  );
}
