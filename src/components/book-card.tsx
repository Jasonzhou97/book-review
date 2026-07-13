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
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    >
      <Link
        href={`/book/${book.slug}`}
        className="group block overflow-hidden rounded-xl border border-border bg-card shadow-soft transition-shadow hover:shadow-lift"
      >
        <div className="relative aspect-[3/4] overflow-hidden">
          <BookCover
            title={book.title}
            author={book.author}
            cover={book.cover}
            className="transition-transform duration-500 group-hover:scale-105"
          />
          {book.favorite && (
            <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/30 backdrop-blur">
              <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-400" />
            </span>
          )}
          <div className="absolute bottom-2 left-2">
            <StatusPill status={book.status} className="backdrop-blur" />
          </div>
        </div>
        <div className="space-y-1.5 p-3.5">
          <h3 className="line-clamp-1 font-semibold leading-tight">
            {book.title}
          </h3>
          <p className="line-clamp-1 text-sm text-muted-foreground">
            {book.author || "Unknown author"}
          </p>
          <div className="flex items-center justify-between pt-1">
            {book.rating > 0 ? (
              <StarRating value={book.rating} size={13} />
            ) : (
              <span className="text-xs text-muted-foreground/70">Unrated</span>
            )}
            <span className="text-[11px] text-muted-foreground">
              {book.chapterCount} ch · {relativeTime(book.updated)}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
