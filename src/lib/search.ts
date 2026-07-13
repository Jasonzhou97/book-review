import "server-only";
import { getAllBooks } from "./storage";
import { SearchHit } from "./types";
import { SECTION_BY_KEY } from "./types";
import { toPlainText } from "./utils";

function makeSnippet(text: string, query: string, len = 140): string {
  const plain = toPlainText(text);
  const idx = plain.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return plain.slice(0, len) + (plain.length > len ? "…" : "");
  const start = Math.max(0, idx - 50);
  const end = Math.min(plain.length, idx + query.length + 90);
  return (
    (start > 0 ? "…" : "") +
    plain.slice(start, end).trim() +
    (end < plain.length ? "…" : "")
  );
}

/**
 * Simple, fast substring + token search across every layer of the library.
 * Returns hits grouped by relevance (title matches rank highest).
 */
export async function searchLibrary(rawQuery: string): Promise<SearchHit[]> {
  const query = rawQuery.trim().toLowerCase();
  if (query.length < 2) return [];

  const books = await getAllBooks();
  const hits: { hit: SearchHit; score: number }[] = [];

  const has = (s: string) => s.toLowerCase().includes(query);

  for (const book of books) {
    if (has(book.title) || has(book.author)) {
      hits.push({
        score: has(book.title) ? 100 : 80,
        hit: {
          bookSlug: book.slug,
          bookTitle: book.title,
          bookAuthor: book.author,
          kind: "book",
          title: book.title,
          snippet: book.author ? `by ${book.author}` : book.genre,
        },
      });
    }

    for (const tag of [...book.tags, book.genre]) {
      if (tag && has(tag)) {
        hits.push({
          score: 60,
          hit: {
            bookSlug: book.slug,
            bookTitle: book.title,
            bookAuthor: book.author,
            kind: "tag",
            title: `#${tag}`,
            snippet: book.title,
          },
        });
        break;
      }
    }

    if (has(book.review)) {
      hits.push({
        score: 50,
        hit: {
          bookSlug: book.slug,
          bookTitle: book.title,
          bookAuthor: book.author,
          kind: "review",
          title: "Overall review",
          snippet: makeSnippet(book.review, query),
        },
      });
    }

    for (const chapter of book.chapters) {
      if (chapter.title && has(chapter.title)) {
        hits.push({
          score: 70,
          hit: {
            bookSlug: book.slug,
            bookTitle: book.title,
            bookAuthor: book.author,
            kind: "chapter",
            chapterId: chapter.id,
            chapterNumber: chapter.number,
            title: `Ch. ${chapter.number}: ${chapter.title}`,
            snippet: book.title,
          },
        });
      }
      for (const [key, value] of Object.entries(chapter.sections)) {
        if (value && has(value)) {
          const def = SECTION_BY_KEY[key];
          hits.push({
            score: 40,
            hit: {
              bookSlug: book.slug,
              bookTitle: book.title,
              bookAuthor: book.author,
              kind: "section",
              chapterId: chapter.id,
              chapterNumber: chapter.number,
              sectionKey: key,
              title: `${def?.icon ?? ""} ${def?.label ?? key} · Ch. ${chapter.number}`,
              snippet: makeSnippet(value, query),
            },
          });
        }
      }
    }
  }

  return hits
    .sort((a, b) => b.score - a.score)
    .slice(0, 40)
    .map((h) => h.hit);
}
