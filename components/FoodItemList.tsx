"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { FoodEntry } from "@/lib/types";
import { MacroPills } from "@/components/MacroPills";

export function FoodItemList({
  items,
  onRemove,
}: {
  items: FoodEntry[];
  onRemove: (id: string) => void;
}) {
  const totalCal = items.reduce((s, i) => s + Number(i.calories), 0);
  const p = items.reduce((s, i) => s + Number(i.protein_g), 0);
  const f = items.reduce((s, i) => s + Number(i.fat_g), 0);
  const c = items.reduce((s, i) => s + Number(i.carbs_g), 0);
  const su = items.reduce((s, i) => s + Number(i.sugar_g), 0);

  return (
    <div className="mt-4 space-y-2">
      <AnimatePresence mode="popLayout">
        {items.map((item, idx) => (
          <motion.div
            key={item.id}
            layout
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ delay: idx * 0.08 }}
            className="group flex items-start justify-between gap-2 border-b border-[var(--pink-200)]/80 pb-2 last:border-0"
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm text-[var(--brown)]">
                • {item.food_name}{" "}
                <span className="text-[var(--brown-muted)]">
                  ({item.serving_size ?? "std. serving"})
                </span>
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="font-[family-name:var(--font-serif)] text-sm italic text-[var(--brown)]">
                {Math.round(Number(item.calories))} kcal
              </span>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                className="rounded-full p-1 text-[var(--pink-400)] opacity-0 transition hover:bg-[var(--pink-100)] group-hover:opacity-100"
                aria-label="Remove item"
              >
                ✕
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {items.length > 0 ? (
        <>
          <div className="border-t border-[var(--pink-200)] pt-3">
            <div className="flex justify-between text-[var(--brown)]">
              <span className="font-semibold">Meal Total</span>
              <span className="font-[family-name:var(--font-serif)] text-lg font-semibold italic text-[var(--gold)]">
                {Math.round(totalCal)} kcal
              </span>
            </div>
          </div>
          <MacroPills protein_g={p} fat_g={f} carbs_g={c} sugar_g={su} />
        </>
      ) : null}
    </div>
  );
}
