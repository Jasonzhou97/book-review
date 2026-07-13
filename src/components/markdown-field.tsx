"use client";

import * as React from "react";
import { Eye, Pencil } from "lucide-react";
import { Markdown } from "@/components/markdown";
import { cn } from "@/lib/utils";

/**
 * An auto-growing Markdown text field. Edits stream out through `onChange`
 * (the parent debounces the save). A per-field preview toggle renders the
 * Markdown so you can proofread without leaving the page.
 */
export function MarkdownField({
  value,
  onChange,
  placeholder,
  className,
  minRows = 2,
  serif = false,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  minRows?: number;
  serif?: boolean;
}) {
  const ref = React.useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = React.useState(false);

  const resize = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, []);

  React.useEffect(() => {
    if (!preview) resize();
  }, [value, preview, resize]);

  return (
    <div className={cn("group/field relative", className)}>
      {value.trim() && (
        <button
          type="button"
          onClick={() => setPreview((p) => !p)}
          className="absolute right-0 top-0 z-10 flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover/field:opacity-100"
          title={preview ? "Edit" : "Preview"}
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
      )}

      {preview ? (
        <div
          className="min-h-[2.5rem] cursor-text rounded-lg px-1 py-1"
          onClick={() => setPreview(false)}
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
            "w-full resize-none rounded-lg border border-transparent bg-transparent px-1 py-1 text-[15px] leading-relaxed outline-none transition-colors placeholder:text-muted-foreground/50 hover:border-border/50 focus:border-border focus:bg-background",
            serif && "font-serif",
          )}
        />
      )}
    </div>
  );
}
