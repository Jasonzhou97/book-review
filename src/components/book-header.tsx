"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Calendar, Heart, Pencil, Trash2 } from "lucide-react";
import { Book, BookMeta, ReadingStatus, STATUS_LABELS } from "@/lib/types";
import { BookCover } from "@/components/book-cover";
import { StarRating } from "@/components/rating";
import { StatusPill } from "@/components/status-pill";
import { SaveIndicator } from "@/components/save-indicator";
import { TagInput } from "@/components/tag-input";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Badge } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/modal";
import {
  deleteBookAction,
  updateBookMetaAction,
} from "@/app/actions";
import { useAutosave } from "@/lib/use-autosave";
import { useBookMode } from "@/components/book-mode";
import { cn, formatDate } from "@/lib/utils";

export function BookHeader({ book }: { book: Book }) {
  const router = useRouter();
  const { mode } = useBookMode();
  const isEdit = mode === "edit";
  const [meta, setMeta] = React.useState<BookMeta>(book);
  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  const { push, state } = useAutosave<Partial<BookMeta>>((patch) =>
    updateBookMetaAction(book.slug, patch),
  );

  const update = (patch: Partial<BookMeta>) => {
    const next = { ...meta, ...patch };
    setMeta(next);
    push(patch);
  };

  return (
    <div className="relative">
      {/* Ambient cover glow */}
      <div className="absolute inset-x-0 -top-8 -z-10 h-56 overflow-hidden opacity-40 blur-3xl">
        <BookCover title={meta.title} author={meta.author} cover={meta.cover} />
      </div>

      <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
        <div className="h-52 w-36 shrink-0 overflow-hidden rounded-xl border border-border shadow-lift">
          <BookCover title={meta.title} author={meta.author} cover={meta.cover} />
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            {isEdit && (
              <Select
                value={meta.status}
                onChange={(e) =>
                  update({ status: e.target.value as ReadingStatus })
                }
                className="h-7 w-auto rounded-full border-none bg-transparent px-0 text-xs font-medium shadow-none focus-visible:ring-0"
              >
                {(["reading", "completed", "queue"] as ReadingStatus[]).map(
                  (s) => (
                    <option key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </option>
                  ),
                )}
              </Select>
            )}
            <StatusPill status={meta.status} />
            {isEdit && <SaveIndicator state={state} />}
          </div>

          {isEdit ? (
            <>
              <input
                value={meta.title}
                onChange={(e) => update({ title: e.target.value })}
                placeholder="Book title"
                className="w-full bg-transparent font-serif text-3xl font-semibold leading-tight tracking-tight outline-none placeholder:text-muted-foreground/50 sm:text-4xl"
              />
              <input
                value={meta.author}
                onChange={(e) => update({ author: e.target.value })}
                placeholder="Author"
                className="w-full bg-transparent text-lg text-muted-foreground outline-none placeholder:text-muted-foreground/50"
              />
            </>
          ) : (
            <>
              <h1 className="break-words font-serif text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                {meta.title}
              </h1>
              {meta.author && (
                <p className="break-words text-lg text-muted-foreground">
                  {meta.author}
                </p>
              )}
            </>
          )}

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
            {isEdit ? (
              <StarRating
                value={meta.rating}
                onChange={(v) => update({ rating: v })}
                size={20}
              />
            ) : (
              meta.rating > 0 && <StarRating value={meta.rating} size={20} />
            )}
            {isEdit ? (
              <button
                onClick={() => update({ favorite: !meta.favorite })}
                className={cn(
                  "inline-flex items-center gap-1.5 text-sm transition-colors",
                  meta.favorite
                    ? "text-rose-500"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Heart
                  className={cn("h-4 w-4", meta.favorite && "fill-current")}
                />
                {meta.favorite ? "Favorite" : "Add to favorites"}
              </button>
            ) : (
              meta.favorite && (
                <span className="inline-flex items-center gap-1.5 text-sm text-rose-500">
                  <Heart className="h-4 w-4 fill-current" />
                  Favorite
                </span>
              )
            )}
            {(meta.startDate || meta.finishDate) && (
              <span
                suppressHydrationWarning
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground"
              >
                <Calendar className="h-4 w-4 shrink-0" />
                {formatDate(meta.startDate) || "—"}
                {meta.finishDate ? ` → ${formatDate(meta.finishDate)}` : ""}
              </span>
            )}
            {isEdit && (
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground"
                onClick={() => setDetailsOpen(true)}
              >
                <Pencil className="h-3.5 w-3.5" />
                Details
              </Button>
            )}
          </div>

          {isEdit ? (
            <div className="pt-1">
              <TagInput
                tags={meta.tags}
                onChange={(t) => update({ tags: t })}
                placeholder="Add topics (strategy, history, psychology…)"
              />
            </div>
          ) : (
            meta.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {meta.tags.map((t) => (
                  <Badge key={t}>{t}</Badge>
                ))}
              </div>
            )
          )}
        </div>
      </div>

      <DetailsModal
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        meta={meta}
        onChange={update}
        onDelete={() => setConfirmDelete(true)}
      />

      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete this book?"
        description="This permanently removes the book and all its chapter files from disk."
      >
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            className="bg-red-500/10"
            onClick={() => deleteBookAction(book.slug)}
          >
            <Trash2 className="h-4 w-4" />
            Delete forever
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function DetailsModal({
  open,
  onClose,
  meta,
  onChange,
  onDelete,
}: {
  open: boolean;
  onClose: () => void;
  meta: BookMeta;
  onChange: (patch: Partial<BookMeta>) => void;
  onDelete: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title="Book details">
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label>Cover image URL</Label>
          <Input
            value={meta.cover}
            onChange={(e) => onChange({ cover: e.target.value })}
            placeholder="https://…"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Genre</Label>
          <Input
            value={meta.genre}
            onChange={(e) => onChange({ genre: e.target.value })}
            placeholder="e.g. History"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Started</Label>
            <Input
              type="date"
              value={meta.startDate?.slice(0, 10)}
              onChange={(e) => onChange({ startDate: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Finished</Label>
            <Input
              type="date"
              value={meta.finishDate?.slice(0, 10)}
              onChange={(e) => onChange({ finishDate: e.target.value })}
            />
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-border pt-4">
          <Button variant="danger" onClick={onDelete}>
            <Trash2 className="h-4 w-4" />
            Delete book
          </Button>
          <Button variant="primary" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}
