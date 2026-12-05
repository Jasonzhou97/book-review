"use client";

import * as React from "react";
import { Eye, Pencil } from "lucide-react";
import { Markdown } from "@/components/markdown";
import { cn } from "@/lib/utils";

/**
 * Controls that only appear on hover should still be reachable by keyboard
 * and on touch screens, which have no hover.
 */
export const HOVER_REVEAL =
  "opacity-0 focus-visible:opacity-100 [@media(hover:none)]:opacity-100";

/**
 * An auto-growing Markdown text field. Edits stream out through `onChange`
 * (the parent debounces the save).
 *
 * Preview is controlled by the parent (`preview` / `onPreviewChange`) so the
 * toggle can live in the field's header row via `<PreviewToggle>` — never
 * floating on top of the text being edited.
 */
export function MarkdownField({
  value,
  onChange,
  placeholder,
  className,
  minRows = 2,
  serif = false,
  preview = false,
  onPreviewChange,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  minRows?: number;
  serif?: boolean;
  preview?: boolean;
  onPreviewChange?: (preview: boolean) => void;
}) {
  const ref = React.useRef<HTMLTextAreaElement>(null);
  const showPreview = preview && value.trim().length > 0;

  const resize = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    // scrollHeight excludes borders; with border-box sizing the box would end
    // up a couple of pixels short and show a scrollbar. Add them back.
    const borders = el.offsetHeight - el.clientHeight;
    el.style.height = `${el.scrollHeight + borders}px`;
  }, []);

  React.useEffect(() => {
    if (!showPreview) resize();
  }, [value, showPreview, resize]);

  // Re-fit when the column width changes (window resize, TOC appearing…).
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let width = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth !== width) {
        width = el.clientWidth;
        resize();
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [showPreview, resize]);

  return (
    <div className={className}>
      {showPreview ? (
        <div
          className="min-h-[2.5rem] cursor-text rounded-lg px-1 py-1"
          onClick={() => onPreviewChange?.(false)}
        >
          <Markdown>{value}</Markdown>
        </div>
      ) : (
        <textarea
          ref={ref}
          value={value}
          rows={minRows}
          onChange={(e) => {
            onChange(e.target.value);
            resize();
          }}
          onFocus={resize}
          placeholder={placeholder}
          className={cn(
            "block w-full resize-none overflow-hidden break-words rounded-lg border border-transparent bg-transparent px-1 py-1 text-[15px] leading-relaxed outline-none transition-colors placeholder:text-muted-foreground/50 hover:border-border/50 focus:border-border focus:bg-background",
            serif && "font-serif",
          )}
        />
      )}
    </div>
  );
}

/** Edit/Preview switch for a `MarkdownField`, rendered in its header row. */
export function PreviewToggle({
  preview,
  onChange,
  className,
}: {
  preview: boolean;
  onChange: (preview: boolean) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!preview)}
      aria-pressed={preview}
      title={preview ? "Back to editing" : "Preview formatted Markdown"}
      className={cn(
        "flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground",
        className,
      )}
    >
      {preview ? (
        <>
          <Pencil className="h-3 w-3" /> Edit
        </>
      ) : (
        <>
          <Eye className="h-3 w-3" /> Preview
        </>
      )}
    </button>
  );
}
