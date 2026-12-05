"use client";

import * as React from "react";
import Link from "next/link";
import { Link2, Plus, X } from "lucide-react";
import { BookSummary } from "@/lib/types";
import { updateBookMetaAction } from "@/app/actions";
import { BookCover } from "@/components/book-cover";
import { Button } from "@/components/ui/button";
import { useBookMode } from "@/components/book-mode";

export function ConnectionsEditor({
  slug,
  connections,
  allBooks,
}: {
  slug: string;
  connections: string[];
  allBooks: BookSummary[];
}) {
  const { mode } = useBookMode();
  const editing = mode === "edit";
  const [linked, setLinked] = React.useState<string[]>(connections);
  const [adding, setAdding] = React.useState(false);

  const byslug = React.useMemo(
    () => new Map(allBooks.map((b) => [b.slug, b])),
    [allBooks],
  );

  const save = (next: string[]) => {
    setLinked(next);
    updateBookMetaAction(slug, { connections: next });
  };

  const candidates = allBooks.filter(
    (b) => b.slug !== slug && !linked.includes(b.slug),
  );

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
          <Link2 className="h-5 w-5 text-primary" />
          Connections
        </h2>
        {editing && candidates.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setAdding((a) => !a)}
          >
            <Plus className="h-4 w-4" />
            Link a book
          </Button>
        )}
      </div>

      {editing && adding && candidates.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2 rounded-xl border border-border bg-card p-3">
          {candidates.map((b) => (
            <button
              key={b.slug}
              onClick={() => {
                save([...linked, b.slug]);
                if (candidates.length === 1) setAdding(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-foreground"
            >
              <Plus className="h-3 w-3" />
              {b.title}
            </button>
          ))}
        </div>
      )}

      {linked.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-card/40 p-5 text-center text-sm text-muted-foreground">
          {editing
            ? "Link books that share themes — strategy, psychology, history — to build a web of ideas you can navigate."
            : "No connected books yet."}
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {linked.map((s) => {
            const b = byslug.get(s);
            if (!b) return null;
            return (
              <div
                key={s}
                className="group flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-soft"
              >
                <Link
                  href={`/book/${b.slug}`}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <div className="h-14 w-10 shrink-0 overflow-hidden rounded-md shadow-sm">
                    <BookCover
                      title={b.title}
                      author={b.author}
                      cover={b.cover}
                      compact
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="line-clamp-2 break-words text-sm font-medium leading-snug">
                      {b.title}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {b.author}
                    </p>
                  </div>
                </Link>
                {editing && (
                  <button
                    onClick={() => save(linked.filter((x) => x !== s))}
                    className="shrink-0 text-muted-foreground opacity-0 transition-opacity hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
                    aria-label="Remove connection"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
