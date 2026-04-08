"use client";

export function MacroPills({
  protein_g,
  fat_g,
  carbs_g,
  sugar_g,
}: {
  protein_g: number;
  fat_g: number;
  carbs_g: number;
  sugar_g: number;
}) {
  const fmt = (n: number) => Math.round(n * 10) / 10;
  return (
    <div className="flex flex-wrap gap-2 pt-2">
      <span className="rounded-full border border-[var(--pink-200)]/60 bg-[var(--macro-protein)] px-3 py-1.5 text-xs font-medium text-[var(--brown)]">
        Protein {fmt(protein_g)}g
      </span>
      <span className="rounded-full border border-[var(--pink-200)]/60 bg-[var(--macro-fat)] px-3 py-1.5 text-xs font-medium text-[var(--brown)]">
        Fat {fmt(fat_g)}g
      </span>
      <span className="rounded-full border border-[var(--pink-200)]/60 bg-[var(--macro-carbs)] px-3 py-1.5 text-xs font-medium text-[var(--brown)]">
        Carbs {fmt(carbs_g)}g
      </span>
      <span className="rounded-full border border-[var(--pink-200)]/60 bg-[var(--macro-sugar)] px-3 py-1.5 text-xs font-medium text-[var(--brown)]">
        Sugar {fmt(sugar_g)}g
      </span>
    </div>
  );
}
