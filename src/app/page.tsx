import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Heart, Sparkles } from "lucide-react";
import { getAllBooks } from "@/lib/storage";
import { BookCard } from "@/components/book-card";
import { BookSummary } from "@/lib/types";
import { EmptyState } from "@/components/empty-state";
import { InsightStrip } from "@/components/insight-strip";
import { TagCloud } from "@/components/tag-cloud";
import { excerpt } from "@/lib/utils";

function toSummary(b: Awaited<ReturnType<typeof getAllBooks>>[number]): BookSummary {
  const { review, chapters, ...meta } = b;
  return {
    ...meta,
    chapterCount: chapters.length,
    excerpt: excerpt(review || chapters[0]?.sections.takeaways || "", 160),
  };
}

export default async function DashboardPage() {
  const books = await getAllBooks();

  if (books.length === 0) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 lg:px-8">
        <EmptyState />
      </div>
    );
  }

  const summaries = books.map(toSummary);
  const reading = summaries.filter((b) => b.status === "reading");
  const favorites = summaries.filter((b) => b.favorite);
  const recentlyReviewed = summaries.slice(0, 6);

  // Gather the freshest chapter-level insights across the whole library.
  const insights = books
    .flatMap((b) =>
      b.chapters
        .filter((c) => (c.sections.takeaways || c.sections.learned || "").trim())
        .map((c) => ({
          bookSlug: b.slug,
          bookTitle: b.title,
          chapterId: c.id,
          chapterNumber: c.number,
          chapterTitle: c.title,
          text: (c.sections.takeaways || c.sections.learned || "").trim(),
          updated: c.updated,
        })),
    )
    .sort((a, b) => (a.updated < b.updated ? 1 : -1))
    .slice(0, 4);

  const allTags = Array.from(
    new Set(
      books.flatMap((b) => [...b.tags, b.genre].filter(Boolean)),
    ),
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8 lg:py-12">
      <header className="mb-10 animate-fade-in">
        <p className="text-sm text-muted-foreground">{greeting()}</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
          Your reading, distilled.
        </h1>
        <p className="mt-2 max-w-xl text-muted-foreground">
          {books.length} book{books.length === 1 ? "" : "s"} ·{" "}
          {books.reduce((n, b) => n + b.chapters.length, 0)} chapter reviews.
          Everything you&apos;ve learned, in one place.
        </p>
      </header>

      {reading.length > 0 && (
        <Section
          icon={<BookOpen className="h-4 w-4" />}
          title="Continue reading"
          href="/library?status=reading"
        >
          <BookGrid books={reading.slice(0, 5)} />
        </Section>
      )}

      {insights.length > 0 && (
        <Section
          icon={<Sparkles className="h-4 w-4" />}
          title="Recently learned"
        >
          <InsightStrip insights={insights} />
        </Section>
      )}

      <Section
        icon={<Clock className="h-4 w-4" />}
        title="Recently reviewed"
        href="/library"
      >
        <BookGrid books={recentlyReviewed} />
      </Section>

      {favorites.length > 0 && (
        <Section icon={<Heart className="h-4 w-4" />} title="Favorites">
          <BookGrid books={favorites.slice(0, 5)} />
        </Section>
      )}

      {allTags.length > 0 && (
        <Section title="Browse by topic">
          <TagCloud tags={allTags} />
        </Section>
      )}
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "Late night reading";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function Section({
  icon,
  title,
  href,
  children,
}: {
  icon?: React.ReactNode;
  title: string;
  href?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-12 animate-fade-in">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          {icon}
          {title}
        </h2>
        {href && (
          <Link
            href={href}
            className="flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function BookGrid({ books }: { books: BookSummary[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {books.map((b) => (
        <BookCard key={b.slug} book={b} />
      ))}
    </div>
  );
}
