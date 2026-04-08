"use client";

import { motion } from "framer-motion";
import { WaterGlass } from "@/components/WaterGlass";

const TARGET = 8;

function messageFor(count: number): string {
  if (count >= 8) return "Hydration hero! You filled every glass today! 💕";
  if (count >= 6) return "Almost there — a couple more sips! 💕";
  if (count >= 4) return "Halfway — your body thanks you! 💕";
  if (count >= 2) return "You're doing great, keep sipping! 💕";
  return "Start small — one glass at a time! 💕";
}

export function WaterTracker({
  glasses,
  goal,
  onGlassesChange,
}: {
  glasses: number;
  goal: number;
  onGlassesChange: (next: number) => Promise<void>;
}) {
  const displayGoal = goal > 0 ? goal : TARGET;
  const count = Math.min(glasses, displayGoal);

  async function setCount(next: number) {
    const clamped = Math.max(0, Math.min(next, displayGoal));
    await onGlassesChange(clamped);
  }

  async function onGlassClick(i: number) {
    const target = i + 1;
    if (count === target) {
      await setCount(i);
    } else {
      await setCount(target);
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35 }}
      className="rounded-[18px] border border-[var(--pink-200)] bg-[var(--cream)] p-6 shadow-[var(--shadow-soft)]"
    >
      <div className="mb-4 flex items-center gap-2">
        <span className="text-2xl">💧</span>
        <h2 className="font-[family-name:var(--font-serif)] text-2xl font-semibold tracking-tight text-[var(--brown)]">
          Water Intake Today
        </h2>
      </div>
      <div className="flex flex-wrap justify-center gap-3 sm:justify-start">
        {Array.from({ length: displayGoal }, (_, i) => (
          <WaterGlass
            key={i}
            filled={i < count}
            onClick={() => void onGlassClick(i)}
          />
        ))}
      </div>
      <p className="mt-4 font-[family-name:var(--font-serif)] text-xl italic text-[var(--brown)]">
        Total: {count} / {displayGoal} glasses
      </p>
      <p className="text-sm text-[var(--brown-muted)]">{messageFor(count)}</p>
      <div className="mt-4 flex justify-end">
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => void setCount(count + 1)}
          className="rounded-full border border-[var(--pink-200)] bg-white px-6 py-2 text-sm font-medium text-[var(--brown)] shadow-[var(--shadow-button)]"
        >
          + Add Glass
        </motion.button>
      </div>
    </motion.section>
  );
}
