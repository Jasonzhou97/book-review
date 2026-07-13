"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, CloudOff, Loader2 } from "lucide-react";
import { SaveState } from "@/lib/use-autosave";

const LABEL: Record<SaveState, string> = {
  idle: "",
  dirty: "Unsaved changes",
  saving: "Saving…",
  saved: "Saved",
  error: "Save failed",
};

export function SaveIndicator({ state }: { state: SaveState }) {
  return (
    <AnimatePresence mode="wait">
      {state !== "idle" && (
        <motion.span
          key={state}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
        >
          {state === "saving" && <Loader2 className="h-3 w-3 animate-spin" />}
          {state === "saved" && (
            <Check className="h-3 w-3 text-emerald-500" />
          )}
          {state === "error" && (
            <CloudOff className="h-3 w-3 text-red-500" />
          )}
          {state === "dirty" && (
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          )}
          {LABEL[state]}
        </motion.span>
      )}
    </AnimatePresence>
  );
}
