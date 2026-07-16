import { marked } from "marked";
import { Book, CHAPTER_SECTIONS, STATUS_LABELS } from "./types";
import { formatDate } from "./utils";

/**
 * Render a book into a clean HTML document. Google Drive imports HTML into a
 * native Google Doc, mapping <h1>/<h2>/<h3> to Title/Heading styles, bold,
 * lists, blockquotes and tables — so the result reads as a properly formatted
 * document rather than a raw Markdown file.
 */

marked.setOptions({ gfm: true, breaks: true });

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function mdToHtml(s: string): string {
  return marked.parse(s.trim()) as string;
}

function stars(rating: number): string {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(Math.max(0, 5 - full));
}

export function bookToHtml(book: Book): string {
  const parts: string[] = [];

  parts.push(`<h1>${esc(book.title)}</h1>`);
  if (book.author) parts.push(`<p><em>by ${esc(book.author)}</em></p>`);

  const meta = [
    book.rating ? `Rating: ${stars(book.rating)} (${book.rating}/5)` : "",
    `Status: ${esc(STATUS_LABELS[book.status])}`,
    book.genre ? `Genre: ${esc(book.genre)}` : "",
    book.tags.length ? `Tags: ${esc(book.tags.join(", "))}` : "",
    book.startDate || book.finishDate
      ? `Read: ${formatDate(book.startDate) || "—"}${
          book.finishDate ? ` → ${formatDate(book.finishDate)}` : ""
        }`
      : "",
  ].filter(Boolean);
  if (meta.length) {
    parts.push(`<p>${meta.join(" &nbsp;·&nbsp; ")}</p>`);
  }

  parts.push("<hr>");

  if (book.review.trim()) {
    parts.push("<h2>Overall Review</h2>");
    parts.push(mdToHtml(book.review));
  }

  for (const c of book.chapters) {
    const title = c.title ? `Chapter ${c.number}: ${c.title}` : `Chapter ${c.number}`;
    parts.push(`<h2>${esc(title)}</h2>`);
    for (const def of CHAPTER_SECTIONS) {
      const value = c.sections[def.key]?.trim();
      if (value) {
        parts.push(`<h3>${esc(def.icon)} ${esc(def.label)}</h3>`);
        parts.push(mdToHtml(value));
      }
    }
  }

  parts.push("<hr>");
  parts.push(
    `<p><em>Exported from Second Shelf${
      book.author ? "" : ""
    }.</em></p>`,
  );

  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(
    book.title,
  )}</title></head><body>${parts.join("\n")}</body></html>`;
}
