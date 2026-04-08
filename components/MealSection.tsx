"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { FoodEntry, MealType } from "@/lib/types";
import { BakeryDivider } from "@/components/BakeryDivider";
import { FoodItemList } from "@/components/FoodItemList";
import { MealInput } from "@/components/MealInput";

const MEAL_META: Record<
  MealType,
  { title: string; emoji: string; placeholder: string }
> = {
  breakfast: {
    title: "Breakfast",
    emoji: "🍳",
    placeholder: 'e.g. "I had 2 scrambled eggs and toast with butter…"',
  },
  snack: {
    title: "Snack",
    emoji: "🍎",
    placeholder: 'e.g. "A handful of almonds and an apple…"',
  },
  lunch: {
    title: "Lunch",
    emoji: "🥗",
    placeholder: 'e.g. "Chicken salad bowl with avocado…"',
  },
  dinner: {
    title: "Dinner",
    emoji: "🍽️",
    placeholder: 'e.g. "Salmon, rice, and roasted broccoli…"',
  },
};

export function MealSection({
  mealType,
  date,
  items,
  onRefresh,
  onToast,
  index,
}: {
  mealType: MealType;
  date: string;
  items: FoodEntry[];
  onRefresh: () => Promise<void>;
  onToast: (message: string) => void;
  index: number;
}) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const meta = MEAL_META[mealType];

  async function handleSubmit() {
    if (!text.trim()) return;
    setLoading(true);
    setSuggestion(null);
    try {
      const res = await fetch("/api/log-meal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          meal: text,
          mealType,
          date,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onToast(
          typeof data.error === "string"
            ? data.error
            : "Oops, our bakery had a hiccup! Try again 🧁",
        );
        return;
      }
      setText("");
      if (typeof data.suggestion === "string" && data.suggestion) {
        setSuggestion(data.suggestion);
      }
      await onRefresh();
    } catch {
      onToast("Oops, our bakery had a hiccup! Try again 🧁");
    } finally {
      setLoading(false);
    }
  }

  async function handleRemove(id: string) {
    try {
      const res = await fetch(`/api/entries/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) {
        onToast("Oops, our bakery had a hiccup! Try again 🧁");
        return;
      }
      await onRefresh();
    } catch {
      onToast("Oops, our bakery had a hiccup! Try again 🧁");
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="rounded-[18px] border border-[var(--pink-200)] bg-[var(--cream)] p-6 shadow-[var(--shadow-soft)]"
    >
      <div className="mb-2 flex items-center gap-2">
        <span className="text-2xl" aria-hidden>
          {meta.emoji}
        </span>
        <h2 className="font-[family-name:var(--font-serif)] text-2xl font-semibold tracking-tight text-[var(--brown)]">
          {meta.title}
        </h2>
      </div>
      <BakeryDivider />
      <MealInput
        label={`What did you eat for ${meta.title.toLowerCase()}? ✍️`}
        placeholder={meta.placeholder}
        value={text}
        onChange={setText}
        onSubmit={handleSubmit}
        loading={loading}
      />
      <FoodItemList items={items} onRemove={handleRemove} />
      {suggestion ? (
        <p className="mt-3 rounded-[14px] border border-[var(--pink-200)]/80 bg-[var(--pink-50)] px-4 py-2 text-sm text-[var(--brown)]">
          💡 {suggestion}
        </p>
      ) : null}
    </motion.section>
  );
}
