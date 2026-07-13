import { getBookSummaries } from "@/lib/storage";
import { LibraryView } from "@/components/library-view";
import { EmptyState } from "@/components/empty-state";

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: { status?: string; tag?: string };
}) {
  const books = await getBookSummaries();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8 lg:py-12">
      <header className="mb-8">
        <h1 className="font-serif text-3xl font-semibold tracking-tight">
          Library
        </h1>
        <p className="mt-1 text-muted-foreground">
          {books.length} book{books.length === 1 ? "" : "s"} on your shelf.
        </p>
      </header>

      {books.length === 0 ? (
        <EmptyState />
      ) : (
        <LibraryView
          books={books}
          initialStatus={searchParams.status}
          initialTag={searchParams.tag}
        />
      )}
    </div>
  );
}
