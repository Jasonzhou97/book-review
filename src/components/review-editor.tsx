"use client";

import * as React from "react";
import { Sparkles } from "lucide-react";
import { updateBookReviewAction } from "@/app/actions";
import { useAutosave } from "@/lib/use-autosave";
import { MarkdownField, PreviewToggle } from "@/components/markdown-field";
import { Markdown } from "@/components/markdown";
import { SaveIndicator } from "@/components/save-indicator";
import { AiAssist } from "@/components/ai-assist";
import { Button } from "@/components/ui/button";
import { useBookMode } from "@/components/book-mode";

const TEMPLATE = `## ⭐ Overall Rating

## 📖 Summary

## 💡 Biggest Lessons

## 🧠 Ideas That Changed My Thinking

## ✍️ Favorite Quotes

## ❌ Things I Disagree With

## 🚀 Actionable Takeaways

## 🎯 Who Should Read This

## 📅 Would I Re-read It?
`;

export function ReviewEditor({
  slug,
  review,
  bookTitle,
  bookAuthor,
}: {
  slug: string;
  review: string;
  bookTitle: string;
  bookAuthor?: string;
}) {
  const { mode } = useBookMode();
  const [value, setValue] = React.useState(review);
  const [preview, setPreview] = React.useState(false);
  const { push, state } = useAutosave<string>((v) =>
    updateBookReviewAction(slug, v),
  );

  const update = (v: string) => {
    setValue(v);
    push(v);
  };

  if (mode === "read") {
    return (
      <div>
        <h2 className="mb-3 font-serif text-xl font-semibold">
          Overall review
        </h2>
        {value.trim() ? (
          <Markdown className="prose-base font-serif">{value}</Markdown>
        ) : (
          <p className="text-sm text-muted-foreground">
            No overall review yet. Click <strong>Edit</strong> to write one.
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-xl font-semibold">Overall review</h2>
        <div className="flex items-center gap-2">
          <SaveIndicator state={state} />
          {value.trim() && (
            <PreviewToggle preview={preview} onChange={setPreview} />
          )}
          <AiAssist
            scope="book"
            bookTitle={bookTitle}
            bookAuthor={bookAuthor}
            getContent={() => value}
            onApply={update}
          />
        </div>
      </div>

      {value.trim() ? (
        <MarkdownField
          value={value}
          onChange={update}
          minRows={6}
          serif
          preview={preview}
          onPreviewChange={setPreview}
          placeholder="Write your overall thoughts…"
        />
      ) : (
        <div className="rounded-xl border border-dashed border-border bg-card/40 p-6 text-center">
          <p className="text-sm text-muted-foreground">
            Capture your big-picture take on the book — summary, biggest
            lessons, favorite quotes, and whether you&apos;d re-read it.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button variant="secondary" onClick={() => update(" ")}>
              Start writing
            </Button>
            <Button variant="primary" onClick={() => update(TEMPLATE)}>
              <Sparkles className="h-4 w-4" />
              Use review template
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
