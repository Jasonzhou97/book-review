"use client";

import * as React from "react";

export type SaveState = "idle" | "dirty" | "saving" | "saved" | "error";

/**
 * Debounced autosave. Returns a `push` callback to enqueue the latest value and
 * a live `state` for UI feedback. The save runs `delay` ms after the last edit;
 * a flush also fires on unmount and when the tab is hidden so nothing is lost.
 */
export function useAutosave<T>(
  save: (value: T) => Promise<void>,
  delay = 800,
) {
  const [state, setState] = React.useState<SaveState>("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout>>();
  const latest = React.useRef<T | null>(null);
  const saveRef = React.useRef(save);
  saveRef.current = save;

  const run = React.useCallback(async () => {
    if (latest.current === null) return;
    const value = latest.current;
    latest.current = null;
    setState("saving");
    try {
      await saveRef.current(value);
      setState("saved");
      setTimeout(() => setState((s) => (s === "saved" ? "idle" : s)), 1800);
    } catch (e) {
      console.error("Autosave failed", e);
      setState("error");
    }
  }, []);

  const push = React.useCallback(
    (value: T) => {
      latest.current = value;
      setState("dirty");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(run, delay);
    },
    [run, delay],
  );

  const flush = React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    void run();
  }, [run]);

  React.useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      flush();
    };
  }, [flush]);

  return { push, flush, state };
}
