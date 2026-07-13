"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { excerpt } from "@/lib/utils";

interface Insight {
  bookSlug: string;
  bookTitle: string;
  chapterId: string;
  chapterNumber: number;
  chapterTitle: string;
  text: string;
}

export function InsightStrip({ insights }: { insights: Insight[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {insights.map((it, i) => (
        <motion.div
          key={`${it.bookSlug}-${it.chapterId}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
        >
          <Link
            href={`/book/${it.bookSlug}#${it.chapterId}`}
            className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-soft transition-shadow hover:shadow-lift"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-primary">
                {it.bookTitle}
              </span>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            <p className="font-serif text-[15px] leading-relaxed text-foreground/90">
              {excerpt(it.text, 220)}
            </p>
            <span className="mt-3 text-xs text-muted-foreground">
              Chapter {it.chapterNumber}
              {it.chapterTitle ? ` · ${it.chapterTitle}` : ""}
            </span>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
