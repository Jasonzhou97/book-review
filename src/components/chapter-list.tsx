"use client";

import * as React from "react";
import { Reorder, useDragControls } from "framer-motion";
import { useRouter } from "next/navigation";
import { BookOpen, Plus } from "lucide-react";
import { Chapter } from "@/lib/types";
import { addChapterAction, reorderChaptersAction } from "@/app/actions";
import { ChapterEditor } from "@/components/chapter-editor";
import { useBookMode } from "@/components/book-mode";
import { Button } from "@/components/ui/button";

export function ChapterList({
  slug,
  chapters: initial,
  bookTitle,
  bookAuthor,
}: {
  slug: string;
  chapters: Chapter[];
  bookTitle: string;
  bookAuthor?: string;
}) {
  const router = useRouter();
  const { mode } = useBookMode();
  const editing = mode === "edit";
  const [chapters, setChapters] = React.useState(initial);
  const [pending, startTransition] = React.useTransition();
  const savedOrder = React.useRef(initial.map((c) => c.id).join(","));

  React.useEffect(() => {
    setChapters(initial);
    savedOrder.current = initial.map((c) => c.id).join(",");
  }, [initial]);

  const commitOrder = (next: Chapter[]) => {
    const order = next.map((c) => c.id).join(",");
    if (order === savedOrder.current) return;
    savedOrder.current = order;
    reorderChaptersAction(
      slug,
      next.map((c) => c.id),
    ).then(() => router.refresh());
  };

  const addChapter = () => {
    startTransition(async () => {
      await addChapterAction(slug);
      router.refresh();
    });
  };

  return (
    <div>
      {chapters.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card/40 py-14 text-center">
          <BookOpen className="mb-3 h-7 w-7 text-muted-foreground" />
          <p className="font-medium">No chapters yet</p>
          {editing ? (
            <>
              <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                Break the book down chapter by chapter to capture what you learn
                as you read.
              </p>
              <Button variant="primary" className="mt-5" onClick={addChapter}>
                <Plus className="h-4 w-4" />
                Add first chapter
              </Button>
            </>
          ) : (
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              Click <strong>Edit</strong> to add chapter reviews.
            </p>
          )}
        </div>
      ) : (
        <Reorder.Group
          axis="y"
          values={chapters}
          onReorder={setChapters}
          className="space-y-3"
        >
          {chapters.map((chapter) => (
            <ChapterItem
              key={chapter.id}
              chapter={chapter}
              slug={slug}
              bookTitle={bookTitle}
              bookAuthor={bookAuthor}
              onDragEnd={() => commitOrder(chapters)}
              onDeleted={() => router.refresh()}
            />
          ))}
        </Reorder.Group>
      )}

      {editing && chapters.length > 0 && (
        <Button
          variant="outline"
          className="mt-4 w-full border-dashed"
          onClick={addChapter}
          disabled={pending}
        >
          <Plus className="h-4 w-4" />
          Add chapter
        </Button>
      )}
    </div>
  );
}

function ChapterItem({
  chapter,
  slug,
  bookTitle,
  bookAuthor,
  onDragEnd,
  onDeleted,
}: {
  chapter: Chapter;
  slug: string;
  bookTitle: string;
  bookAuthor?: string;
  onDragEnd: () => void;
  onDeleted: () => void;
}) {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={chapter}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDragEnd}
    >
      <ChapterEditor
        slug={slug}
        chapter={chapter}
        bookTitle={bookTitle}
        bookAuthor={bookAuthor}
        onDeleted={onDeleted}
        dragHandleProps={{
          onPointerDown: (e) => controls.start(e),
        }}
      />
    </Reorder.Item>
  );
}
