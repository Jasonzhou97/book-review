"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Grid3x3, List, Search, SlidersHorizontal } from "lucide-react";
import { BookSummary, ReadingStatus, STATUS_LABELS } from "@/lib/types";
import { BookCard } from "@/components/book-card";
import { BookCover } from "@/components/book-cover";
import { StatusPill } from "@/components/status-pill";
import { StarRating } from "@/components/rating";
import { Input, Select } from "@/components/ui/primitives";
import { cn, relativeTime } from "@/lib/utils";

type SortKey = "recent" | "title" | "rating";
type View = "grid" | "list";

export function LibraryView({
  books,
  initialStatus,
  initialTag,
}: {
  books: BookSummary[];
  initialStatus?: string;
  initialTag?: string;
}) {
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState<string>(initialStatus ?? "all");
  const [tag, setTag] = React.useState<string>(initialTag ?? "all");
  const [sort, setSort] = React.useState<SortKey>("recent");
  const [view, setView] = React.useState<View>("grid");

  const allTags = React.useMemo(
    () =>
      Array.from(
        new Set(books.flatMap((b) => [...b.tags, b.genre].filter(Boolean))),
      ).sort(),
    [books],
  );

  const filtered = React.useMemo(() => {
    let list = books.filter((b) => {
      if (status !== "all" && b.status !== status) return false;
      if (tag !== "all" && ![...b.tags, b.genre].includes(tag)) return false;
      if (query) {
        const q = query.toLowerCase();
        if (
          !b.title.toLowerCase().includes(q) &&
          !b.author.toLowerCase().includes(q) &&
          !b.tags.join(" ").toLowerCase().includes(q)
        )
          return false;
      }
      return true;
    });
    list = [...list].sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title);
      if (sort === "rating") return b.rating - a.rating;
      return a.updated < b.updated ? 1 : -1;
    });
    return list;
  }, [books, status, tag, query, sort]);

  return (
    <div>
      {/* Controls */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title, author, or tag…"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-auto"
          >
            <option value="all">All statuses</option>
            {(["reading", "completed", "queue"] as ReadingStatus[]).map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
          {allTags.length > 0 && (
            <Select
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="w-auto"
            >
              <option value="all">All topics</option>
              {allTags.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          )}
          <Select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="w-auto"
          >
            <option value="recent">Recently edited</option>
            <option value="title">Title A–Z</option>
            <option value="rating">Highest rated</option>
          </Select>
          <div className="flex items-center rounded-lg border border-border p-0.5">
            <ViewButton
              active={view === "grid"}
              onClick={() => setView("grid")}
              label="Grid view"
            >
              <Grid3x3 className="h-4 w-4" />
            </ViewButton>
            <ViewButton
              active={view === "list"}
              onClick={() => setView("list")}
              label="List view"
            >
              <List className="h-4 w-4" />
            </ViewButton>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border py-16 text-center text-muted-foreground">
          <SlidersHorizontal className="mb-3 h-6 w-6" />
          No books match these filters.
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((b) => (
            <BookCard key={b.slug} book={b} />
          ))}
        </div>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {filtered.map((b, i) => (
            <motion.div
              key={b.slug}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.02 }}
            >
              <Link
                href={`/book/${b.slug}`}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 sm:gap-4"
              >
                <div className="h-16 w-12 shrink-0 overflow-hidden rounded-md shadow-sm">
                  <BookCover
                    title={b.title}
                    author={b.author}
                    cover={b.cover}
                    compact
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-2 break-words font-medium leading-snug">
                    {b.title}
                  </h3>
                  <p className="truncate text-sm text-muted-foreground">
                    {b.author || "Unknown author"}
                  </p>
                </div>
                <div className="hidden shrink-0 sm:block">
                  {b.rating > 0 && <StarRating value={b.rating} size={13} />}
                </div>
                <StatusPill status={b.status} />
                <span
                  suppressHydrationWarning
                  className="hidden w-24 shrink-0 text-right text-xs text-muted-foreground md:block"
                >
                  {relativeTime(b.updated)}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function ViewButton({
  active,
  onClick,
  label,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      title={label}
      className={cn(
        "flex h-7 w-7 items-center justify-center rounded-md transition-colors",
        active
          ? "bg-muted text-foreground"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
