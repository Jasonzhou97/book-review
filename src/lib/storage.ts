import "server-only";
import fs from "fs/promises";
import path from "path";
import matter from "gray-matter";
import {
  Book,
  BookMeta,
  BookSummary,
  Chapter,
  ReadingStatus,
} from "./types";
import { markdownToSections, sectionsToMarkdown } from "./markdown";
import { excerpt, slugify } from "./utils";

/**
 * All data lives in a plain `books/` folder at the project root — one directory
 * per book, holding a `metadata.md` (frontmatter + overall review) plus one
 * `chapter-NN.md` file per chapter. Everything is human-readable and portable;
 * backing up is just copying the folder.
 */
const BOOKS_DIR = path.join(process.cwd(), "books");

async function ensureBooksDir() {
  await fs.mkdir(BOOKS_DIR, { recursive: true });
}

function bookDir(slug: string) {
  return path.join(BOOKS_DIR, slug);
}

async function exists(p: string) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

function nowIso() {
  return new Date().toISOString();
}

function chapterFileName(number: number) {
  return `chapter-${String(number).padStart(2, "0")}.md`;
}

function coerceStatus(v: unknown): ReadingStatus {
  return v === "reading" || v === "completed" || v === "queue" ? v : "queue";
}

function asStringArray(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String).filter(Boolean);
  if (typeof v === "string" && v.trim())
    return v
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  return [];
}

function parseMeta(slug: string, data: Record<string, unknown>): BookMeta {
  return {
    slug,
    title: String(data.title ?? "Untitled"),
    author: String(data.author ?? ""),
    cover: String(data.cover ?? ""),
    genre: String(data.genre ?? ""),
    tags: asStringArray(data.tags),
    rating: Number(data.rating ?? 0),
    status: coerceStatus(data.status),
    favorite: Boolean(data.favorite),
    startDate: String(data.startDate ?? ""),
    finishDate: String(data.finishDate ?? ""),
    created: String(data.created ?? nowIso()),
    updated: String(data.updated ?? nowIso()),
    connections: asStringArray(data.connections),
  };
}

function serializeMeta(meta: BookMeta, review: string): string {
  const frontmatter = {
    title: meta.title,
    author: meta.author,
    cover: meta.cover,
    genre: meta.genre,
    tags: meta.tags,
    rating: meta.rating,
    status: meta.status,
    favorite: meta.favorite,
    startDate: meta.startDate,
    finishDate: meta.finishDate,
    connections: meta.connections,
    created: meta.created,
    updated: meta.updated,
  };
  return matter.stringify(review ? `\n${review}\n` : "\n", frontmatter);
}

async function readChapter(slug: string, file: string): Promise<Chapter> {
  const raw = await fs.readFile(path.join(bookDir(slug), file), "utf8");
  const { data, content } = matter(raw);
  const id = file.replace(/\.md$/, "");
  const numFromName = Number(id.replace(/[^0-9]/g, "")) || 0;
  return {
    id,
    number: Number(data.number ?? numFromName),
    title: String(data.title ?? ""),
    difficulty: Number(data.difficulty ?? 0),
    tags: asStringArray(data.tags),
    updated: String(data.updated ?? nowIso()),
    sections: markdownToSections(content),
  };
}

function serializeChapter(chapter: Chapter): string {
  const frontmatter = {
    number: chapter.number,
    title: chapter.title,
    difficulty: chapter.difficulty,
    tags: chapter.tags,
    updated: chapter.updated,
  };
  const body = sectionsToMarkdown(chapter.sections);
  return matter.stringify(`\n${body}\n`, frontmatter);
}

export async function listBookSlugs(): Promise<string[]> {
  await ensureBooksDir();
  const entries = await fs.readdir(BOOKS_DIR, { withFileTypes: true });
  const slugs: string[] = [];
  for (const e of entries) {
    if (e.isDirectory() && (await exists(path.join(BOOKS_DIR, e.name, "metadata.md")))) {
      slugs.push(e.name);
    }
  }
  return slugs;
}

export async function getBook(slug: string): Promise<Book | null> {
  const metaPath = path.join(bookDir(slug), "metadata.md");
  if (!(await exists(metaPath))) return null;
  const raw = await fs.readFile(metaPath, "utf8");
  const { data, content } = matter(raw);
  const meta = parseMeta(slug, data);

  const files = (await fs.readdir(bookDir(slug)))
    .filter((f) => /^chapter-\d+\.md$/.test(f))
    .sort();
  const chapters = await Promise.all(files.map((f) => readChapter(slug, f)));
  chapters.sort((a, b) => a.number - b.number);

  return { ...meta, review: content.trim(), chapters };
}

export async function getAllBooks(): Promise<Book[]> {
  const slugs = await listBookSlugs();
  const books = await Promise.all(slugs.map(getBook));
  return books
    .filter((b): b is Book => b !== null)
    .sort((a, b) => (a.updated < b.updated ? 1 : -1));
}

export async function getBookSummaries(): Promise<BookSummary[]> {
  const books = await getAllBooks();
  return books.map((b) => ({
    ...metaOf(b),
    chapterCount: b.chapters.length,
    excerpt: excerpt(b.review || b.chapters[0]?.sections.takeaways || "", 160),
  }));
}

function metaOf(b: Book): BookMeta {
  const { review, chapters, ...meta } = b;
  return meta;
}

/* ------------------------------- Mutations ------------------------------- */

export async function createBook(input: Partial<BookMeta>): Promise<string> {
  await ensureBooksDir();
  const title = input.title?.trim() || "Untitled Book";
  let slug = slugify(title) || "untitled";
  let n = 2;
  while (await exists(bookDir(slug))) {
    slug = `${slugify(title)}-${n++}`;
  }
  await fs.mkdir(bookDir(slug), { recursive: true });
  const meta: BookMeta = {
    slug,
    title,
    author: input.author ?? "",
    cover: input.cover ?? "",
    genre: input.genre ?? "",
    tags: input.tags ?? [],
    rating: input.rating ?? 0,
    status: input.status ?? "reading",
    favorite: input.favorite ?? false,
    startDate: input.startDate ?? "",
    finishDate: input.finishDate ?? "",
    created: nowIso(),
    updated: nowIso(),
    connections: input.connections ?? [],
  };
  await fs.writeFile(
    path.join(bookDir(slug), "metadata.md"),
    serializeMeta(meta, ""),
    "utf8",
  );
  return slug;
}

export async function updateBookMeta(
  slug: string,
  patch: Partial<BookMeta>,
): Promise<void> {
  const book = await getBook(slug);
  if (!book) throw new Error(`Book not found: ${slug}`);
  const meta: BookMeta = { ...metaOf(book), ...patch, slug, updated: nowIso() };
  await fs.writeFile(
    path.join(bookDir(slug), "metadata.md"),
    serializeMeta(meta, book.review),
    "utf8",
  );
}

export async function updateBookReview(
  slug: string,
  review: string,
): Promise<void> {
  const book = await getBook(slug);
  if (!book) throw new Error(`Book not found: ${slug}`);
  const meta: BookMeta = { ...metaOf(book), updated: nowIso() };
  await fs.writeFile(
    path.join(bookDir(slug), "metadata.md"),
    serializeMeta(meta, review),
    "utf8",
  );
}

export async function deleteBook(slug: string): Promise<void> {
  await fs.rm(bookDir(slug), { recursive: true, force: true });
}

export async function addChapter(
  slug: string,
  input?: { title?: string },
): Promise<string> {
  const book = await getBook(slug);
  if (!book) throw new Error(`Book not found: ${slug}`);
  const nextNumber =
    book.chapters.reduce((max, c) => Math.max(max, c.number), 0) + 1;
  const chapter: Chapter = {
    id: `chapter-${String(nextNumber).padStart(2, "0")}`,
    number: nextNumber,
    title: input?.title ?? "",
    difficulty: 0,
    tags: [],
    updated: nowIso(),
    sections: {},
  };
  await fs.writeFile(
    path.join(bookDir(slug), chapterFileName(nextNumber)),
    serializeChapter(chapter),
    "utf8",
  );
  await touchBook(slug);
  return chapter.id;
}

export async function updateChapter(
  slug: string,
  chapterId: string,
  patch: Partial<Omit<Chapter, "id" | "number">>,
): Promise<void> {
  const book = await getBook(slug);
  if (!book) throw new Error(`Book not found: ${slug}`);
  const chapter = book.chapters.find((c) => c.id === chapterId);
  if (!chapter) throw new Error(`Chapter not found: ${chapterId}`);
  const updated: Chapter = {
    ...chapter,
    ...patch,
    sections: patch.sections ?? chapter.sections,
    updated: nowIso(),
  };
  await fs.writeFile(
    path.join(bookDir(slug), chapterFileName(chapter.number)),
    serializeChapter(updated),
    "utf8",
  );
  await touchBook(slug);
}

export async function deleteChapter(
  slug: string,
  chapterId: string,
): Promise<void> {
  const book = await getBook(slug);
  if (!book) return;
  const chapter = book.chapters.find((c) => c.id === chapterId);
  if (!chapter) return;
  await fs.rm(path.join(bookDir(slug), chapterFileName(chapter.number)), {
    force: true,
  });
  await touchBook(slug);
}

/**
 * Persist a new chapter order. Chapters are renumbered 1..N and their files
 * renamed to match, so the on-disk order always mirrors the app.
 */
export async function reorderChapters(
  slug: string,
  orderedIds: string[],
): Promise<void> {
  const book = await getBook(slug);
  if (!book) return;
  const byId = new Map(book.chapters.map((c) => [c.id, c]));

  // Write to temp names first to avoid collisions during renumbering.
  const staged: { chapter: Chapter; newNumber: number }[] = [];
  orderedIds.forEach((id, i) => {
    const chapter = byId.get(id);
    if (chapter) staged.push({ chapter, newNumber: i + 1 });
  });

  for (const { chapter } of staged) {
    await fs.rm(path.join(bookDir(slug), chapterFileName(chapter.number)), {
      force: true,
    });
  }
  for (const { chapter, newNumber } of staged) {
    const renumbered: Chapter = {
      ...chapter,
      id: `chapter-${String(newNumber).padStart(2, "0")}`,
      number: newNumber,
    };
    await fs.writeFile(
      path.join(bookDir(slug), chapterFileName(newNumber)),
      serializeChapter(renumbered),
      "utf8",
    );
  }
  await touchBook(slug);
}

async function touchBook(slug: string) {
  const metaPath = path.join(bookDir(slug), "metadata.md");
  const raw = await fs.readFile(metaPath, "utf8");
  const { data, content } = matter(raw);
  const meta = parseMeta(slug, data);
  meta.updated = nowIso();
  await fs.writeFile(metaPath, serializeMeta(meta, content.trim()), "utf8");
}
