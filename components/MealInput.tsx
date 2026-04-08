"use client";

import { motion } from "framer-motion";

export function MealInput({
  label,
  placeholder,
  value,
  onChange,
  onSubmit,
  loading,
  buttonLabel = "Log It 🧁",
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  loading: boolean;
  buttonLabel?: string;
}) {
  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-[var(--brown)]">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        disabled={loading}
        className="w-full resize-y rounded-2xl border border-[var(--pink-200)] bg-white px-5 py-4 text-[var(--brown)] shadow-inner outline-none transition placeholder:text-[var(--brown-muted)]/55 focus:border-[var(--pink-300)] focus:ring-1 focus:ring-[var(--pink-200)]"
      />
      <div className="flex flex-col items-end gap-2">
        {loading ? (
          <motion.p
            animate={{ opacity: [0.55, 1, 0.55] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            className="text-sm text-[var(--brown-muted)]"
          >
            Checking the recipe book…
          </motion.p>
        ) : null}
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.99 }}
          disabled={loading || !value.trim()}
          onClick={onSubmit}
          className="rounded-full bg-[var(--pink-400)] px-8 py-3 text-sm font-medium text-white shadow-[var(--shadow-button)] transition hover:bg-[var(--pink-500)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {buttonLabel}
        </motion.button>
      </div>
    </div>
  );
}
