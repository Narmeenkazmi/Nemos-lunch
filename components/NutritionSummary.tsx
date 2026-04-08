"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CookieBar } from "@/components/CookieBar";
import { CupcakeDisplay } from "@/components/CupcakeDisplay";
import type { DailySummary } from "@/lib/types";

export function NutritionSummary({
  summary,
}: {
  summary: DailySummary | null;
}) {
  const s = summary;
  const showConfetti =
    s && s.calorie_goal > 0 && Math.round(s.total_calories) === Math.round(s.calorie_goal);

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="rounded-[18px] border border-[var(--pink-200)] bg-[var(--cream)] p-6 shadow-[var(--shadow-soft)] sm:p-8"
    >
      <div className="mb-6 flex items-center justify-center gap-2">
        <span className="text-2xl">🧁</span>
        <h2 className="font-[family-name:var(--font-serif)] text-2xl font-semibold tracking-tight text-[var(--brown)]">
          Nutritional Summary
        </h2>
      </div>

      <CupcakeDisplay
        totalCalories={s?.total_calories ?? 0}
        calorieGoal={s?.calorie_goal ?? 2000}
      />

      <div className="mt-8 flex items-center justify-center gap-2">
        <span className="text-xl">🍪</span>
        <h3 className="font-[family-name:var(--font-serif)] text-lg font-medium text-[var(--brown)]">
          Macros
        </h3>
      </div>
      <div className="mt-4">
        <CookieBar
          protein_g={s?.protein_g ?? 0}
          fat_g={s?.fat_g ?? 0}
          carbs_g={s?.carbs_g ?? 0}
          sugar_g={s?.sugar_g ?? 0}
        />
      </div>

      <AnimatePresence>
        {showConfetti ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-40 flex items-start justify-center pt-24"
          >
            {Array.from({ length: 18 }).map((_, i) => (
              <motion.span
                key={i}
                className="absolute text-lg"
                initial={{ y: -20, x: 0, opacity: 1, rotate: 0 }}
                animate={{
                  y: 400,
                  x: (i % 5) * 40 - 80,
                  opacity: 0,
                  rotate: 180,
                }}
                transition={{ duration: 2, delay: i * 0.03, ease: "easeIn" }}
              >
                {["🎉", "✨", "🧁", "🍪"][i % 4]}
              </motion.span>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.section>
  );
}
