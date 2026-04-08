"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { motion } from "framer-motion";
import { DateCarousel } from "@/components/DateCarousel";
import { MealSection } from "@/components/MealSection";
import { NutritionSummary } from "@/components/NutritionSummary";
import { Toast } from "@/components/Toast";
import { WaterTracker } from "@/components/WaterTracker";
import { BakeryDivider } from "@/components/BakeryDivider";
import { formatPakistanLongDate, getPakistanTodayString } from "@/lib/date";
import type { DailySummary, FoodEntry, MealType } from "@/lib/types";

const MEALS: MealType[] = ["breakfast", "snack", "lunch", "dinner"];

export function Dashboard() {
  const [date, setDate] = useState(() => getPakistanTodayString());
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [water, setWater] = useState(0);
  const [toast, setToast] = useState({ message: "", visible: false });

  const showToast = useCallback((message: string) => {
    setToast({ message, visible: true });
    window.setTimeout(() => setToast((t) => ({ ...t, visible: false })), 4000);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const [er, sr, wr] = await Promise.all([
        fetch(`/api/entries?date=${encodeURIComponent(date)}`, { credentials: "include" }),
        fetch(`/api/daily-summary?date=${encodeURIComponent(date)}`, { credentials: "include" }),
        fetch(`/api/water?date=${encodeURIComponent(date)}`, { credentials: "include" }),
      ]);
      if (er.ok) {
        const j = await er.json();
        setEntries(Array.isArray(j.entries) ? j.entries : []);
      }
      if (sr.ok) {
        setSummary((await sr.json()) as DailySummary);
      }
      if (wr.ok) {
        const w = await wr.json();
        setWater(typeof w.glasses_count === "number" ? w.glasses_count : 0);
      }
    } catch {
      showToast("Oops, our bakery had a hiccup! Try again 🧁");
    }
  }, [date, showToast]);

  useEffect(() => {
    const ctrl = new AbortController();
    (async () => {
      try {
        const [er, sr, wr] = await Promise.all([
          fetch(`/api/entries?date=${encodeURIComponent(date)}`, {
            credentials: "include",
            signal: ctrl.signal,
          }),
          fetch(`/api/daily-summary?date=${encodeURIComponent(date)}`, {
            credentials: "include",
            signal: ctrl.signal,
          }),
          fetch(`/api/water?date=${encodeURIComponent(date)}`, {
            credentials: "include",
            signal: ctrl.signal,
          }),
        ]);
        if (ctrl.signal.aborted) return;
        if (er.ok) {
          const j = await er.json();
          setEntries(Array.isArray(j.entries) ? j.entries : []);
        }
        if (sr.ok) {
          setSummary((await sr.json()) as DailySummary);
        }
        if (wr.ok) {
          const w = await wr.json();
          setWater(typeof w.glasses_count === "number" ? w.glasses_count : 0);
        }
      } catch {
        if (!ctrl.signal.aborted) {
          showToast("Oops, our bakery had a hiccup! Try again 🧁");
        }
      }
    })();
    return () => ctrl.abort();
  }, [date, showToast]);

  const byMeal = useMemo(() => {
    const m: Record<MealType, FoodEntry[]> = {
      breakfast: [],
      snack: [],
      lunch: [],
      dinner: [],
    };
    for (const e of entries) {
      const t = e.meal_type as MealType;
      if (m[t]) m[t].push(e);
    }
    return m;
  }, [entries]);

  async function setWaterGlasses(next: number) {
    try {
      const res = await fetch("/api/water", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ date, glasses_count: next }),
      });
      if (!res.ok) {
        showToast("Oops, our bakery had a hiccup! Try again 🧁");
        return;
      }
      await refresh();
    } catch {
      showToast("Oops, our bakery had a hiccup! Try again 🧁");
    }
  }

  function exportCsv() {
    if (entries.length === 0) {
      showToast("Nothing to export for this day yet 🧁");
      return;
    }
    const headers = [
      "food_name",
      "brand",
      "meal_type",
      "calories",
      "protein_g",
      "fat_g",
      "carbs_g",
      "sugar_g",
      "serving_size",
    ];
    const rows = entries.map((e) =>
      [
        e.food_name,
        e.brand ?? "",
        e.meal_type,
        e.calories,
        e.protein_g,
        e.fat_g,
        e.carbs_g,
        e.sugar_g,
        e.serving_size ?? "",
      ]
        .map((c) => `"${String(c).replace(/"/g, '""')}"`)
        .join(","),
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nemos-lunch-${date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const formattedHeader = useMemo(() => formatPakistanLongDate(date), [date]);

  return (
    <div className="relative min-h-screen bg-[var(--pink-50)] pb-16 font-[family-name:var(--font-sans)] text-[var(--brown)]">
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.35]"
        aria-hidden
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.08'/%3E%3C/svg%3E")`,
        }}
      />

      <header className="sticky top-0 z-30 border-b border-[var(--pink-200)]/60 bg-[var(--pink-50)]/90 px-4 py-6 backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-3xl flex-col gap-4 lg:max-w-5xl">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-[family-name:var(--font-serif)] text-3xl font-semibold tracking-tight text-[var(--brown)] sm:text-4xl">
                🧁 Nemo&apos;s lunch
              </h1>
              <p className="mt-1 text-sm font-medium text-[var(--brown-muted)]">Track every delicious bite</p>
            </div>
            <div className="text-right">
              <p className="font-[family-name:var(--font-serif)] text-lg italic text-[var(--brown)]">
                {formattedHeader}
              </p>
              <p className="text-xs text-[var(--brown-muted)]">Pakistan time (PKT, UTC+5)</p>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={exportCsv}
                className="mt-2 inline-flex items-center gap-2 rounded-[50px] border border-[var(--pink-200)] bg-white px-4 py-2 text-xs font-semibold text-[var(--brown)]"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </motion.button>
            </div>
          </div>
          <DateCarousel date={date} onChange={setDate} />
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-8 lg:max-w-5xl">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
          <div id="water" className="min-w-0">
            <WaterTracker
              glasses={water}
              goal={summary?.water_goal ?? 8}
              onGlassesChange={setWaterGlasses}
            />
          </div>
          <div id="summary" className="min-w-0">
            <NutritionSummary summary={summary} />
          </div>
        </div>

        <BakeryDivider />

        <nav className="hidden flex-wrap justify-center gap-2 lg:flex" aria-label="Meal sections">
          {MEALS.map((m) => (
            <a
              key={m}
              href={`#${m}`}
              className="rounded-[50px] border border-[var(--pink-200)] bg-[var(--cream)] px-4 py-2 text-sm font-medium capitalize text-[var(--brown)] hover:border-[var(--pink-400)]"
            >
              {m === "breakfast" && "🍳 "}
              {m === "snack" && "🍎 "}
              {m === "lunch" && "🥗 "}
              {m === "dinner" && "🍽️ "}
              {m}
            </a>
          ))}
        </nav>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {MEALS.map((mealType, index) => (
            <div key={mealType} id={mealType} className="scroll-mt-28">
              <MealSection
                mealType={mealType}
                date={date}
                items={byMeal[mealType]}
                onRefresh={refresh}
                onToast={showToast}
                index={index}
              />
            </div>
          ))}
        </motion.div>
      </main>

      <Toast message={toast.message} visible={toast.visible} />
    </div>
  );
}
