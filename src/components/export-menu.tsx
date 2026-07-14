"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, FileJson, FileText } from "lucide-react";
import { Book } from "@/lib/types";
import { bookToMarkdown } from "@/lib/book-markdown";
import { Button } from "@/components/ui/button";

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ExportMenu({ book }: { book: Book }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const base = book.slug;

  return (
    <div className="relative" ref={ref}>
      <Button variant="outline" size="sm" onClick={() => setOpen((o) => !o)}>
        <Download className="h-4 w-4" />
        Export
      </Button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4 }}
            transition={{ duration: 0.12 }}
            className="absolute right-0 z-20 mt-1 w-44 overflow-hidden rounded-xl border border-border bg-card p-1 shadow-lift"
          >
            <MenuItem
              icon={<FileText className="h-4 w-4" />}
              label="Markdown (.md)"
              onClick={() => {
                download(
                  `${base}.md`,
                  bookToMarkdown(book),
                  "text/markdown",
                );
                setOpen(false);
              }}
            />
            <MenuItem
              icon={<FileJson className="h-4 w-4" />}
              label="JSON (.json)"
              onClick={() => {
                download(
                  `${base}.json`,
                  JSON.stringify(book, null, 2),
                  "application/json",
                );
                setOpen(false);
              }}
            />
            <MenuItem
              icon={<FileText className="h-4 w-4" />}
              label="Print / PDF"
              onClick={() => {
                window.print();
                setOpen(false);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors hover:bg-muted"
    >
      <span className="text-muted-foreground">{icon}</span>
      {label}
    </button>
  );
}
