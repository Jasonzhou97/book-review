"use client";

import * as React from "react";
import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  BookPlus,
  Hash,
  Home,
  Library,
  Network,
  Quote,
  Search,
  Sparkles,
} from "lucide-react";
import { BookSummary, SearchHit } from "@/lib/types";
import { searchAction } from "@/app/actions";
import { NewBookDialog } from "@/components/new-book-dialog";

const KIND_ICON: Record<SearchHit["kind"], React.ReactNode> = {
  book: <BookOpen className="h-4 w-4" />,
  review: <Sparkles className="h-4 w-4" />,
  chapter: <BookOpen className="h-4 w-4" />,
  section: <Quote className="h-4 w-4" />,
  tag: <Hash className="h-4 w-4" />,
};

export function CommandPalette({
  open,
  setOpen,
  books,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
  books: BookSummary[];
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [hits, setHits] = React.useState<SearchHit[]>([]);
  const [newBookOpen, setNewBookOpen] = React.useState(false);

  React.useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  React.useEffect(() => {
    let active = true;
    if (query.trim().length < 2) {
      setHits([]);
      return;
    }
    const t = setTimeout(async () => {
      const results = await searchAction(query);
      if (active) setHits(results);
    }, 120);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [query]);

  const go = (path: string) => {
    setOpen(false);
    router.push(path);
  };

  const hitPath = (h: SearchHit) => {
    if (h.chapterId) return `/book/${h.bookSlug}#${h.chapterId}`;
    return `/book/${h.bookSlug}`;
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -8 }}
              transition={{ duration: 0.15 }}
              className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-card shadow-lift"
            >
              <Command shouldFilter={false} loop>
                <div className="flex items-center gap-3 border-b border-border px-4">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Command.Input
                    autoFocus
                    value={query}
                    onValueChange={setQuery}
                    placeholder="Search books, chapters, quotes, ideas…"
                    className="h-12 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
                  />
                  <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground sm:block">
                    ESC
                  </kbd>
                </div>

                <Command.List className="max-h-[52vh] overflow-y-auto p-2">
                  <Command.Empty className="py-8 text-center text-sm text-muted-foreground">
                    {query.length < 2
                      ? "Start typing to search your library."
                      : "No matches found."}
                  </Command.Empty>

                  {query.length < 2 && (
                    <Command.Group
                      heading="Navigate"
                      className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground"
                    >
                      <PaletteItem
                        icon={<Home className="h-4 w-4" />}
                        label="Dashboard"
                        onSelect={() => go("/")}
                      />
                      <PaletteItem
                        icon={<Library className="h-4 w-4" />}
                        label="Library"
                        onSelect={() => go("/library")}
                      />
                      <PaletteItem
                        icon={<Network className="h-4 w-4" />}
                        label="Connections"
                        onSelect={() => go("/connections")}
                      />
                      <PaletteItem
                        icon={<BookPlus className="h-4 w-4" />}
                        label="Add a new book"
                        onSelect={() => {
                          setOpen(false);
                          setNewBookOpen(true);
                        }}
                      />
                    </Command.Group>
                  )}

                  {query.length < 2 && books.length > 0 && (
                    <Command.Group
                      heading="Recent books"
                      className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground"
                    >
                      {books.slice(0, 5).map((b) => (
                        <PaletteItem
                          key={b.slug}
                          icon={<BookOpen className="h-4 w-4" />}
                          label={b.title}
                          hint={b.author}
                          onSelect={() => go(`/book/${b.slug}`)}
                        />
                      ))}
                    </Command.Group>
                  )}

                  {hits.length > 0 && (
                    <Command.Group
                      heading="Results"
                      className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground"
                    >
                      {hits.map((h, i) => (
                        <PaletteItem
                          key={`${h.bookSlug}-${h.kind}-${i}`}
                          icon={KIND_ICON[h.kind]}
                          label={h.title}
                          hint={h.snippet}
                          value={`${h.title}-${i}`}
                          onSelect={() => go(hitPath(h))}
                        />
                      ))}
                    </Command.Group>
                  )}
                </Command.List>
              </Command>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <NewBookDialog open={newBookOpen} setOpen={setNewBookOpen} />
    </>
  );
}

function PaletteItem({
  icon,
  label,
  hint,
  value,
  onSelect,
}: {
  icon: React.ReactNode;
  label: string;
  hint?: string;
  value?: string;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      value={value ?? label}
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm outline-none data-[selected=true]:bg-muted"
    >
      <span className="text-muted-foreground">{icon}</span>
      <span className="flex-1 truncate">{label}</span>
      {hint && (
        <span className="max-w-[45%] truncate text-xs text-muted-foreground">
          {hint}
        </span>
      )}
    </Command.Item>
  );
}
