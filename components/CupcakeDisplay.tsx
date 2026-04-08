"use client";

import { motion } from "framer-motion";
import { useCountUp } from "@/hooks/useCountUp";
import { CalorieProgressArc } from "@/components/CalorieProgressArc";

export function CupcakeDisplay({
  totalCalories,
  calorieGoal,
}: {
  totalCalories: number;
  calorieGoal: number;
}) {
  const animated = useCountUp(totalCalories, 600);

  return (
    <div className="flex flex-col items-center gap-2">
      <motion.div
        key={totalCalories}
        initial={{ scaleY: 1, scaleX: 1 }}
        animate={{ scaleY: [1, 1.05, 0.97, 1], scaleX: [1, 1.02, 0.99, 1] }}
        transition={{ duration: 0.4 }}
      >
        <svg viewBox="0 0 200 200" className="h-40 w-40">
          <ellipse cx="100" cy="170" rx="70" ry="18" fill="rgba(90, 74, 82, 0.08)" />
          <path
            d="M55 150 L70 95 L130 95 L145 150 Z"
            fill="var(--cream)"
            stroke="var(--pink-200)"
            strokeWidth="1.25"
          />
          <path
            d="M65 100 Q100 55 135 100 Q100 120 65 100"
            fill="var(--pink-300)"
            stroke="var(--pink-200)"
            strokeWidth="1"
          />
          <circle cx="88" cy="82" r="3.5" fill="#dcc9d4" />
          <circle cx="112" cy="78" r="3" fill="#c9b3c0" />
          <circle cx="100" cy="70" r="3.5" fill="#e0d0d9" />
          <circle cx="120" cy="88" r="3" fill="#d4c4d0" />
        </svg>
      </motion.div>
      <p className="text-4xl font-[family-name:var(--font-serif)] italic text-[var(--gold)] [text-shadow:0_2px_24px_rgba(184,149,106,0.25)]">
        {animated.toLocaleString("en-US")} kcal
      </p>
      <p className="text-sm font-medium text-[var(--brown)]">Today&apos;s Total</p>
      <CalorieProgressArc current={totalCalories} goal={calorieGoal} />
    </div>
  );
}
