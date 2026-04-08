"use client";

import { CookieIcon } from "@/components/CookieIcon";

export function CookieBar({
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
  return (
    <div className="flex flex-wrap justify-center gap-6">
      <CookieIcon label="Protein" value={protein_g} macro="protein" delay={0} />
      <CookieIcon label="Fats" value={fat_g} macro="fat" delay={0.2} />
      <CookieIcon label="Carbs" value={carbs_g} macro="carbs" delay={0.4} />
      <CookieIcon label="Sugar" value={sugar_g} macro="sugar" delay={0.6} />
    </div>
  );
}
