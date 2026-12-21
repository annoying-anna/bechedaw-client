"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { subscribeServerWakeup } from "@/services/api";

export function ServerWakeupBanner() {
  const [wakingUp, setWakingUp] = useState(false);

  useEffect(() => {
    return subscribeServerWakeup(setWakingUp);
  }, []);

  return (
    <AnimatePresence>
      {wakingUp && (
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.2 }}
          role="status"
          aria-live="polite"
          className="fixed left-1/2 top-4 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-primary/30 bg-card/95 px-4 py-2 text-xs font-medium text-foreground shadow-lg backdrop-blur sm:text-sm print:hidden"
        >
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>Waking up the server...</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
