"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { BookSummary } from "@/lib/types";
import { BookCover } from "@/components/book-cover";
import { StatusPill } from "@/components/status-pill";
import { StarRating } from "@/components/rating";
import { relativeTime } from "@/lib/utils";

export function BookCard({ book }: { book: BookSummary }) {
  return (
    <motion.div
      className="h-full"
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    >
      <Link
        href={`/book/${book.slug}`}
        title={book.author ? `${book.title} — ${book.author}` : book.title}
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-soft transition-shadow hover:shadow-lift"
      >
        {/* Cover: nothing is overlaid on the lower half, so it never collides
            with the placeholder title or a real cover's artwork. */}
        <div className="relative aspect-[3/4] shrink-0 overflow-hidden">
          <BookCover
            title={book.title}
            author={book.author}
            cover={book.cover}
            className="transition-transform duration-500 group-hover:scale-105"
          />
          {book.favorite && (
            <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/40 backdrop-blur">
              <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-400" />
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-1.5 p-3.5">
          {/* Two lines (reserved) so long titles aren't cut to a few words and
              every card in a row lines up. */}
          <h3 className="line-clamp-2 min-h-[2.5rem] break-words font-semibold leading-5">
            {book.title}
          </h3>
          <p className="truncate text-sm text-muted-foreground">
            {book.author || "Unknown author"}
          </p>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 pt-1.5">
            <StatusPill status={book.status} />
            {book.rating > 0 ? (
              <StarRating value={book.rating} size={12} />
            ) : (
              <span className="text-xs text-muted-foreground/70">Unrated</span>
            )}
          </div>
          <p className="truncate text-[11px] text-muted-foreground">
            {book.chapterCount} {book.chapterCount === 1 ? "chapter" : "chapters"}
            {" · "}
            {/* Relative time differs between server render and hydration. */}
            <span suppressHydrationWarning>{relativeTime(book.updated)}</span>
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
