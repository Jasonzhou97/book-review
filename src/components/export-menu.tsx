"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, FileJson, FileText } from "lucide-react";
import { Book, CHAPTER_SECTIONS } from "@/lib/types";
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

function bookToMarkdown(book: Book): string {
  const lines: string[] = [];
  lines.push(`# ${book.title}`);
  if (book.author) lines.push(`*by ${book.author}*`);
  lines.push("");
  const meta = [
    book.rating ? `**Rating:** ${book.rating}/5` : "",
    `**Status:** ${book.status}`,
    book.tags.length ? `**Tags:** ${book.tags.join(", ")}` : "",
  ].filter(Boolean);
  if (meta.length) lines.push(meta.join(" · "), "");
  if (book.review.trim()) {
    lines.push("## Overall Review", "", book.review, "");
  }
  for (const c of book.chapters) {
    lines.push(`## Chapter ${c.number}${c.title ? `: ${c.title}` : ""}`, "");
    for (const def of CHAPTER_SECTIONS) {
      const v = c.sections[def.key]?.trim();
      if (v) lines.push(`### ${def.icon} ${def.label}`, "", v, "");
    }
  }
  return lines.join("\n");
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
