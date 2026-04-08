"use client";

import { motion, AnimatePresence } from "framer-motion";

export function Toast({
  message,
  visible,
}: {
  message: string;
  visible: boolean;
}) {
  return (
    <AnimatePresence>
      {visible && message ? (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          className="fixed bottom-6 left-1/2 z-50 max-w-md -translate-x-1/2 rounded-2xl border border-[var(--pink-200)] bg-[var(--cream)] px-6 py-3 text-center text-sm text-[var(--brown)] shadow-[var(--shadow-soft)]"
        >
          {message}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
