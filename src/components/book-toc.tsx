"use client";

import * as React from "react";
import { Chapter } from "@/lib/types";
import { cn } from "@/lib/utils";

export function BookToc({ chapters }: { chapters: Chapter[] }) {
  const [active, setActive] = React.useState<string>("");

  React.useEffect(() => {
    const ids = ["overview", ...chapters.map((c) => c.id), "connections"];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [chapters]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  if (chapters.length === 0) return null;

  return (
    <nav className="sticky top-20 hidden max-h-[calc(100vh-6rem)] overflow-y-auto xl:block">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        On this page
      </p>
      <ul className="space-y-0.5 border-l border-border">
        <TocLink
          label="Overview"
          active={active === "overview"}
          onClick={() => scrollTo("overview")}
        />
        {chapters.map((c) => (
          <TocLink
            key={c.id}
            label={`${c.number}. ${c.title || "Untitled"}`}
            active={active === c.id}
            onClick={() => scrollTo(c.id)}
          />
        ))}
        <TocLink
          label="Connections"
          active={active === "connections"}
          onClick={() => scrollTo("connections")}
        />
      </ul>
    </nav>
  );
}

function TocLink({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        onClick={onClick}
        title={label}
        className={cn(
          // Wrap (up to two lines) instead of cutting chapter names short.
          "-ml-px line-clamp-2 w-full break-words border-l-2 py-1 pl-3 text-left text-sm leading-snug transition-colors",
          active
            ? "border-primary font-medium text-foreground"
            : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
        )}
      >
        {label}
      </button>
    </li>
  );
}
