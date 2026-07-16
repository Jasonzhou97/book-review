"use client";

import * as React from "react";
import { Check, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";

type Mode = "read" | "edit";

const BookModeContext = React.createContext<{
  mode: Mode;
  setMode: (m: Mode) => void;
}>({ mode: "read", setMode: () => {} });

/**
 * Book pages open in read/preview mode by default — everything renders as
 * clean formatted text. Toggling to edit mode reveals the inline editors.
 */
export function BookModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = React.useState<Mode>("read");
  return (
    <BookModeContext.Provider value={{ mode, setMode }}>
      {children}
    </BookModeContext.Provider>
  );
}

export function useBookMode() {
  return React.useContext(BookModeContext);
}

export function EditModeToggle() {
  const { mode, setMode } = useBookMode();
  const editing = mode === "edit";
  return (
    <Button
      variant={editing ? "primary" : "outline"}
      size="sm"
      onClick={() => setMode(editing ? "read" : "edit")}
    >
      {editing ? (
        <>
          <Check className="h-4 w-4" />
          Done
        </>
      ) : (
        <>
          <Pencil className="h-4 w-4" />
          Edit
        </>
      )}
    </Button>
  );
}
