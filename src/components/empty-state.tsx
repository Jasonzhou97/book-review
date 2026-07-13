"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { BookPlus, Library } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NewBookDialog } from "@/components/new-book-dialog";

export function EmptyState() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-20 text-center"
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Library className="h-7 w-7" />
        </span>
        <h2 className="mt-5 font-serif text-2xl font-semibold">
          Your shelf is empty
        </h2>
        <p className="mt-2 max-w-sm text-muted-foreground">
          Add your first book to begin building a personal knowledge base —
          chapter by chapter, insight by insight.
        </p>
        <Button
          variant="primary"
          size="lg"
          className="mt-6"
          onClick={() => setOpen(true)}
        >
          <BookPlus className="h-4 w-4" />
          Add your first book
        </Button>
      </motion.div>
      <NewBookDialog open={open} setOpen={setOpen} />
    </>
  );
}
