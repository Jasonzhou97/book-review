import { getAllBooks } from "@/lib/storage";
import { KnowledgeGraph } from "@/components/knowledge-graph";
import { EmptyState } from "@/components/empty-state";
import { GraphNode, GraphLink } from "@/lib/types-graph";

export default async function ConnectionsPage() {
  const books = await getAllBooks();

  if (books.length === 0) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 lg:px-8">
        <EmptyState />
      </div>
    );
  }

  const nodes: GraphNode[] = books.map((b) => ({
    slug: b.slug,
    title: b.title,
    author: b.author,
    cover: b.cover,
    tags: [...b.tags, b.genre].filter(Boolean),
    chapterCount: b.chapters.length,
  }));

  const linkSet = new Set<string>();
  const links: GraphLink[] = [];
  const addLink = (a: string, b: string, reason: string) => {
    if (a === b) return;
    const key = [a, b].sort().join("::");
    if (linkSet.has(key)) return;
    linkSet.add(key);
    links.push({ source: a, target: b, reason });
  };

  // Explicit, user-authored connections take priority.
  for (const b of books) {
    for (const c of b.connections) addLink(b.slug, c, "linked");
  }
  // Implicit connections via shared topics.
  for (let i = 0; i < books.length; i++) {
    for (let j = i + 1; j < books.length; j++) {
      const a = books[i];
      const b = books[j];
      const shared = [...a.tags, a.genre]
        .filter(Boolean)
        .filter((t) => [...b.tags, b.genre].includes(t));
      if (shared.length) addLink(a.slug, b.slug, shared[0]);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8 lg:py-12">
      <header className="mb-8">
        <h1 className="font-serif text-3xl font-semibold tracking-tight">
          Knowledge graph
        </h1>
        <p className="mt-1 max-w-xl text-muted-foreground">
          Every book you&apos;ve reviewed, connected by shared themes and the
          links you draw between ideas. Hover a book to trace its threads.
        </p>
      </header>

      <KnowledgeGraph nodes={nodes} links={links} />
    </div>
  );
}
