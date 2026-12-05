"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  GripVertical,
  Plus,
  Trash2,
} from "lucide-react";
import {
  Chapter,
  CHAPTER_SECTIONS,
  ChapterSections,
} from "@/lib/types";
import { updateChapterAction, deleteChapterAction } from "@/app/actions";
import { sectionsToMarkdown, markdownToSections } from "@/lib/markdown";
import { useAutosave } from "@/lib/use-autosave";
import { AiAssist } from "@/components/ai-assist";
import {
  HOVER_REVEAL,
  MarkdownField,
  PreviewToggle,
} from "@/components/markdown-field";
import { Markdown } from "@/components/markdown";
import { SaveIndicator } from "@/components/save-indicator";
import { DifficultyDots, TagInput } from "@/components/tag-input";
import { Badge } from "@/components/ui/primitives";
import { useBookMode } from "@/components/book-mode";
import { cn } from "@/lib/utils";

export function ChapterEditor({
  slug,
  chapter,
  bookTitle,
  bookAuthor,
  dragHandleProps,
  onDeleted,
}: {
  slug: string;
  chapter: Chapter;
  bookTitle: string;
  bookAuthor?: string;
  dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>;
  onDeleted: () => void;
}) {
  const { mode } = useBookMode();
  const editing = mode === "edit";
  const [open, setOpen] = React.useState(true);
  const [title, setTitle] = React.useState(chapter.title);
  const [difficulty, setDifficulty] = React.useState(chapter.difficulty);
  const [tags, setTags] = React.useState<string[]>(chapter.tags);
  const [sections, setSections] = React.useState<ChapterSections>(
    chapter.sections,
  );

  const { push, state } = useAutosave<Partial<Chapter>>((patch) =>
    updateChapterAction(slug, chapter.id, patch),
  );

  const save = (patch: Partial<Chapter>) => {
    push({ title, difficulty, tags, sections, ...patch });
  };

  const activeKeys = CHAPTER_SECTIONS.filter(
    (s) => (sections[s.key] ?? "").trim().length > 0,
  ).map((s) => s.key);
  const [manuallyAdded, setManuallyAdded] = React.useState<string[]>([]);
  const [previewing, setPreviewing] = React.useState<string[]>([]);
  const setPreview = (key: string, on: boolean) =>
    setPreviewing((p) => (on ? [...p, key] : p.filter((k) => k !== key)));
  const shownKeys = CHAPTER_SECTIONS.filter(
    (s) => activeKeys.includes(s.key) || manuallyAdded.includes(s.key),
  );
  const hiddenSections = CHAPTER_SECTIONS.filter(
    (s) => !activeKeys.includes(s.key) && !manuallyAdded.includes(s.key),
  );
  // In read mode only surface sections that actually have content.
  const readKeys = CHAPTER_SECTIONS.filter((s) =>
    (sections[s.key] ?? "").trim(),
  );

  const setSection = (key: string, value: string) => {
    const next = { ...sections, [key]: value };
    setSections(next);
    save({ sections: next });
  };

  const removeSection = (key: string) => {
    const next = { ...sections, [key]: "" };
    setSections(next);
    setManuallyAdded((m) => m.filter((k) => k !== key));
    save({ sections: next });
  };

  const applyAiResult = (markdown: string) => {
    const next = markdownToSections(markdown);
    setSections(next);
    setOpen(true);
    save({ sections: next });
  };

  return (
    <div
      id={chapter.id}
      className="scroll-mt-20 overflow-hidden rounded-xl border border-border bg-card shadow-soft"
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2.5">
        {editing && dragHandleProps && (
          <button
            {...dragHandleProps}
            className="cursor-grab touch-none text-muted-foreground/40 transition-colors hover:text-muted-foreground active:cursor-grabbing"
            aria-label="Reorder chapter"
          >
            <GripVertical className="h-4 w-4" />
          </button>
        )}
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-semibold text-muted-foreground">
            {chapter.number}
          </span>
          {editing ? (
            <input
              value={title}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => {
                setTitle(e.target.value);
                save({ title: e.target.value });
              }}
              placeholder={`Chapter ${chapter.number}`}
              className="min-w-0 flex-1 truncate bg-transparent text-[15px] font-semibold outline-none placeholder:font-normal placeholder:text-muted-foreground/60"
            />
          ) : (
            <span className="min-w-0 flex-1 break-words text-[15px] font-semibold">
              {title || `Chapter ${chapter.number}`}
            </span>
          )}
        </button>

        {editing && (
          <>
            <SaveIndicator state={state} />
            <AiAssist
              scope="chapter"
              bookTitle={bookTitle}
              bookAuthor={bookAuthor}
              chapterTitle={title || `Chapter ${chapter.number}`}
              sectioned
              size="icon"
              getContent={() => sectionsToMarkdown(sections)}
              onApply={applyAiResult}
            />
            <ChapterMenu
              onDelete={async () => {
                await deleteChapterAction(slug, chapter.id);
                onDeleted();
              }}
            />
          </>
        )}
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Collapse chapter" : "Expand chapter"}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted"
        >
          <ChevronRight
            className={cn(
              "h-4 w-4 transition-transform",
              open && "rotate-90",
            )}
          />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="border-t border-border px-4 py-4">
              {/* Meta row */}
              {editing ? (
                <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      Difficulty
                    </span>
                    <DifficultyDots
                      value={difficulty}
                      onChange={(v) => {
                        setDifficulty(v);
                        save({ difficulty: v });
                      }}
                    />
                  </div>
                  <div className="min-w-[180px] flex-1">
                    <TagInput
                      tags={tags}
                      onChange={(t) => {
                        setTags(t);
                        save({ tags: t });
                      }}
                      placeholder="Chapter tags…"
                    />
                  </div>
                </div>
              ) : (
                (difficulty > 0 || tags.length > 0) && (
                  <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                    {difficulty > 0 && (
                      <span className="flex items-center gap-2 text-xs text-muted-foreground">
                        Difficulty <DifficultyDots value={difficulty} />
                      </span>
                    )}
                    {tags.map((t) => (
                      <Badge key={t}>{t}</Badge>
                    ))}
                  </div>
                )
              )}

              {/* Sections */}
              {editing ? (
                <>
                  <div className="space-y-5">
                    {shownKeys.map((def) => (
                      <div key={def.key} className="group/section">
                        {/* Header row holds the field's controls so they never
                            sit on top of the text being edited. */}
                        <div className="mb-1 flex min-w-0 items-center gap-2">
                          <span className="shrink-0 text-sm">{def.icon}</span>
                          <h4 className="min-w-0 truncate text-sm font-semibold text-foreground/80">
                            {def.label}
                          </h4>
                          <div className="ml-auto flex shrink-0 items-center gap-1">
                            {(sections[def.key] ?? "").trim() && (
                              <PreviewToggle
                                preview={previewing.includes(def.key)}
                                onChange={(on) => setPreview(def.key, on)}
                                className={cn(
                                  HOVER_REVEAL,
                                  "group-hover/section:opacity-100",
                                  previewing.includes(def.key) && "opacity-100",
                                )}
                              />
                            )}
                            <button
                              type="button"
                              onClick={() => removeSection(def.key)}
                              title={`Remove ${def.label}`}
                              className={cn(
                                HOVER_REVEAL,
                                "flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11px] text-muted-foreground transition-all hover:bg-red-500/10 hover:text-red-500 group-hover/section:opacity-100",
                              )}
                            >
                              <Trash2 className="h-3 w-3" />
                              Remove
                            </button>
                          </div>
                        </div>
                        <MarkdownField
                          value={sections[def.key] ?? ""}
                          onChange={(v) => setSection(def.key, v)}
                          placeholder={def.placeholder}
                          preview={previewing.includes(def.key)}
                          onPreviewChange={(on) => setPreview(def.key, on)}
                        />
                      </div>
                    ))}
                  </div>

                  {hiddenSections.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-1.5 border-t border-border pt-4">
                      {hiddenSections.map((def) => (
                        <button
                          key={def.key}
                          onClick={() =>
                            setManuallyAdded((m) => [...m, def.key])
                          }
                          className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-foreground"
                        >
                          <Plus className="h-3 w-3" />
                          {def.icon} {def.label}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              ) : readKeys.length > 0 ? (
                <div className="space-y-5">
                  {readKeys.map((def) => (
                    <div key={def.key}>
                      <div className="mb-1 flex items-center gap-2">
                        <span className="text-sm">{def.icon}</span>
                        <h4 className="text-sm font-semibold text-foreground/80">
                          {def.label}
                        </h4>
                      </div>
                      <Markdown>{sections[def.key] ?? ""}</Markdown>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No notes in this chapter yet.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ChapterMenu({ onDelete }: { onDelete: () => void }) {
  const [confirm, setConfirm] = React.useState(false);
  return (
    <button
      onClick={() => {
        if (confirm) onDelete();
        else {
          setConfirm(true);
          setTimeout(() => setConfirm(false), 2500);
        }
      }}
      className={cn(
        "flex h-7 shrink-0 items-center gap-1 rounded-lg px-2 text-muted-foreground transition-colors",
        confirm
          ? "bg-red-500/10 text-red-500"
          : "hover:bg-muted hover:text-foreground",
      )}
      title="Delete chapter"
    >
      <Trash2 className="h-3.5 w-3.5" />
      {confirm && <span className="text-xs font-medium">Confirm</span>}
    </button>
  );
}
