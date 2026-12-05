import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, BookOpen } from "lucide-react";
import { getBook, getBookSummaries } from "@/lib/storage";
import { BookHeader } from "@/components/book-header";
import { ReviewEditor } from "@/components/review-editor";
import { ChapterList } from "@/components/chapter-list";
import { ConnectionsEditor } from "@/components/connections-editor";
import { BookToc } from "@/components/book-toc";
import { ExportMenu } from "@/components/export-menu";
import { GoogleSyncButton } from "@/components/google-sync-button";
import { BookModeProvider, EditModeToggle } from "@/components/book-mode";

export default async function BookPage({
  params,
}: {
  params: { slug: string };
}) {
  const book = await getBook(params.slug);
  if (!book) notFound();

  const allBooks = await getBookSummaries();

  return (
    <BookModeProvider>
    <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <Link
          href="/library"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Library
        </Link>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          <EditModeToggle />
          <Suspense fallback={null}>
            <GoogleSyncButton slug={book.slug} />
          </Suspense>
          <ExportMenu book={book} />
        </div>
      </div>

      <BookHeader book={book} />

      <div className="mt-10 grid gap-10 xl:grid-cols-[1fr_200px]">
        <div className="min-w-0 space-y-12">
          <section id="overview" className="scroll-mt-20">
            <ReviewEditor
              slug={book.slug}
              review={book.review}
              bookTitle={book.title}
              bookAuthor={book.author}
            />
          </section>

          <section id="chapters" className="scroll-mt-20">
            <div className="mb-4 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <h2 className="font-serif text-xl font-semibold">
                Chapter reviews
              </h2>
              <span className="text-sm text-muted-foreground">
                {book.chapters.length}
              </span>
            </div>
            <ChapterList
              slug={book.slug}
              chapters={book.chapters}
              bookTitle={book.title}
              bookAuthor={book.author}
            />
          </section>

          <section id="connections" className="scroll-mt-20">
            <ConnectionsEditor
              slug={book.slug}
              connections={book.connections}
              allBooks={allBooks}
            />
          </section>
        </div>

        <aside>
          <BookToc chapters={book.chapters} />
        </aside>
      </div>
    </div>
    </BookModeProvider>
  );
}
