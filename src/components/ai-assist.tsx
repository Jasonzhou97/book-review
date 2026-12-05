"use client";

import * as React from "react";
import { Check, Copy, Loader2, Sparkles, Wand2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/markdown";
import { aiAssistAction } from "@/app/actions";
import { AiMode, AiScope } from "@/lib/ai";
import { cn } from "@/lib/utils";

export function AiAssist({
  scope,
  bookTitle,
  bookAuthor,
  chapterTitle,
  sectioned,
  getContent,
  onApply,
  size = "sm",
  className,
}: {
  scope: AiScope;
  bookTitle: string;
  bookAuthor?: string;
  chapterTitle?: string;
  sectioned?: boolean;
  getContent: () => string;
  onApply: (text: string) => void;
  size?: "sm" | "icon";
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [mode, setMode] = React.useState<AiMode | null>(null);
  const [pending, setPending] = React.useState(false);
  const [result, setResult] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  const reset = () => {
    setMode(null);
    setResult(null);
    setError(null);
    setPending(false);
  };

  const run = async (m: AiMode) => {
    const content = getContent();
    if (!content.trim()) {
      setError("There's nothing written here yet to work on.");
      setMode(m);
      return;
    }
    setMode(m);
    setResult(null);
    setError(null);
    setPending(true);
    const res = await aiAssistAction({
      mode: m,
      scope,
      bookTitle,
      bookAuthor,
      chapterTitle,
      content,
      sectioned,
    });
    setPending(false);
    if (res.ok && res.text) setResult(res.text);
    else setError(res.error ?? "Something went wrong.");
  };

  const copy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const label =
    scope === "chapter"
      ? chapterTitle
        ? `Chapter: ${chapterTitle}`
        : "This chapter"
      : bookTitle;

  return (
    <>
      {size === "icon" ? (
        <button
          onClick={() => setOpen(true)}
          title="AI assist"
          className={cn(
            "flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary",
            className,
          )}
        >
          <Sparkles className="h-3.5 w-3.5" />
          AI
        </button>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setOpen(true)}
          className={cn("text-primary hover:bg-primary/10", className)}
        >
          <Sparkles className="h-4 w-4" />
          AI assist
        </Button>
      )}

      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          setTimeout(reset, 200);
        }}
        title="AI assist"
        description={label}
        className="max-w-2xl"
      >
        <div className="space-y-4">
          {/* Mode picker */}
          <div className="flex flex-wrap gap-2">
            <ModeButton
              active={mode === "improve"}
              onClick={() => run("improve")}
              icon={<Wand2 className="h-4 w-4" />}
              title="Improve writing"
              desc="Fix grammar & clarify, keep your voice"
            />
            <ModeButton
              active={mode === "summarize"}
              onClick={() => run("summarize")}
              icon={<Sparkles className="h-4 w-4" />}
              title="Summarize"
              desc="Distill the key takeaways"
            />
          </div>

          {/* Body */}
          {pending && (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-muted/30 px-4 py-12 text-center text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              Thinking about {label}…
            </div>
          )}

          {error && !pending && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          {result && !pending && (
            <div className="max-h-[46vh] overflow-y-auto rounded-xl border border-border bg-background p-4">
              <Markdown>{result}</Markdown>
            </div>
          )}

          {/* Actions */}
          {result && !pending && (
            <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground sm:max-w-[50%]">
                {mode === "improve"
                  ? "Applying replaces your current text. Your files are plain Markdown, so nothing is lost you can't undo by editing."
                  : "Summaries are copy-only — paste it wherever you like."}
              </p>
              <div className="flex shrink-0 justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={copy}>
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {copied ? "Copied" : "Copy"}
                </Button>
                {mode === "improve" && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      onApply(result);
                      setOpen(false);
                      setTimeout(reset, 200);
                    }}
                  >
                    <Check className="h-4 w-4" />
                    Apply
                  </Button>
                )}
              </div>
            </div>
          )}

          {!mode && !pending && (
            <p className="text-center text-xs text-muted-foreground">
              Runs locally against the Claude API using your own key.
            </p>
          )}
        </div>
      </Modal>
    </>
  );
}

function ModeButton({
  active,
  onClick,
  icon,
  title,
  desc,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex min-w-[220px] flex-1 items-start gap-3 rounded-xl border p-3 text-left transition-colors",
        active
          ? "border-primary/50 bg-primary/5"
          : "border-border hover:border-primary/30 hover:bg-muted/50",
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
          active ? "bg-primary text-primary-foreground" : "bg-muted text-primary",
        )}
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-xs text-muted-foreground">{desc}</span>
      </span>
    </button>
  );
}
