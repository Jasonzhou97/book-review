"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  BookPlus,
  Home,
  Library,
  Menu,
  Network,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { BookSummary } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-provider";
import { CommandPalette } from "@/components/command-palette";
import { NewBookDialog } from "@/components/new-book-dialog";
import { Button } from "@/components/ui/button";

const NAV = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/library", label: "Library", icon: Library },
  { href: "/connections", label: "Connections", icon: Network },
];

export function AppShell({
  books,
  children,
}: {
  books: BookSummary[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [newBookOpen, setNewBookOpen] = React.useState(false);
  const [mobileNav, setMobileNav] = React.useState(false);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "n" && !e.shiftKey) {
        // avoid hijacking new-window in some setups by requiring no target input
        const el = document.activeElement;
        const typing =
          el instanceof HTMLInputElement ||
          el instanceof HTMLTextAreaElement ||
          (el as HTMLElement)?.isContentEditable;
        if (!typing) {
          e.preventDefault();
          setNewBookOpen(true);
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  React.useEffect(() => setMobileNav(false), [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-border bg-subtle/60 backdrop-blur-xl lg:flex">
        <SidebarContent
          isActive={isActive}
          onNewBook={() => setNewBookOpen(true)}
          onSearch={() => setPaletteOpen(true)}
        />
      </aside>

      {/* Mobile drawer */}
      {mobileNav && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileNav(false)}
          />
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            className="absolute inset-y-0 left-0 flex w-64 flex-col border-r border-border bg-card"
          >
            <SidebarContent
              isActive={isActive}
              onNewBook={() => {
                setMobileNav(false);
                setNewBookOpen(true);
              }}
              onSearch={() => {
                setMobileNav(false);
                setPaletteOpen(true);
              }}
              onClose={() => setMobileNav(false)}
            />
          </motion.aside>
        </div>
      )}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-xl lg:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileNav(true)}
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <button
            onClick={() => setPaletteOpen(true)}
            className="group flex h-9 flex-1 max-w-md items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 text-sm text-muted-foreground transition-colors hover:bg-muted"
          >
            <Search className="h-4 w-4" />
            <span className="flex-1 text-left">Search your library…</span>
            <kbd className="hidden rounded border border-border bg-background px-1.5 py-0.5 text-[10px] sm:block">
              ⌘K
            </kbd>
          </button>

          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
            <Button
              variant="primary"
              size="sm"
              className="hidden sm:inline-flex"
              onClick={() => setNewBookOpen(true)}
            >
              <BookPlus className="h-4 w-4" />
              New book
            </Button>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>

      <CommandPalette
        open={paletteOpen}
        setOpen={setPaletteOpen}
        books={books}
      />
      <NewBookDialog open={newBookOpen} setOpen={setNewBookOpen} />
    </div>
  );
}

function SidebarContent({
  isActive,
  onNewBook,
  onSearch,
  onClose,
}: {
  isActive: (href: string) => boolean;
  onNewBook: () => void;
  onSearch: () => void;
  onClose?: () => void;
}) {
  return (
    <>
      <div className="flex h-14 items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="font-serif text-lg font-semibold tracking-tight">
            Second Shelf
          </span>
        </Link>
        {onClose && (
          <button onClick={onClose} className="lg:hidden">
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
        {NAV.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/60",
              )}
            >
              {active && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-lg bg-muted"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <item.icon className="relative h-[18px] w-[18px]" />
              <span className="relative">{item.label}</span>
            </Link>
          );
        })}

        <button
          onClick={onSearch}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
        >
          <Search className="h-[18px] w-[18px]" />
          Search
        </button>
      </nav>

      <div className="border-t border-border p-3">
        <Button
          variant="secondary"
          className="w-full justify-start"
          onClick={onNewBook}
        >
          <BookPlus className="h-4 w-4" />
          Add a book
        </Button>
        <p className="mt-3 px-2 text-[11px] leading-relaxed text-muted-foreground">
          Your notes live as Markdown files in{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-[10px]">
            /books
          </code>
          . Back up by copying the folder.
        </p>
      </div>
    </>
  );
}
