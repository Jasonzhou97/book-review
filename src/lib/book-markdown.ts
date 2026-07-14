import { Book, CHAPTER_SECTIONS } from "./types";
import { formatDate } from "./utils";

/**
 * Serialize a full book — metadata, overall review, and every chapter with its
 * structured sections — into a single self-contained Markdown document. Used by
 * both the local export menu and the Google Drive sync so the two always match.
 */
export function bookToMarkdown(book: Book): string {
  const lines: string[] = [];
  lines.push(`# ${book.title}`);
  if (book.author) lines.push(`*by ${book.author}*`);
  lines.push("");

  const meta = [
    book.rating ? `**Rating:** ${book.rating}/5` : "",
    `**Status:** ${book.status}`,
    book.genre ? `**Genre:** ${book.genre}` : "",
    book.tags.length ? `**Tags:** ${book.tags.join(", ")}` : "",
    book.startDate || book.finishDate
      ? `**Read:** ${formatDate(book.startDate) || "—"}${
          book.finishDate ? ` → ${formatDate(book.finishDate)}` : ""
        }`
      : "",
  ].filter(Boolean);
  if (meta.length) lines.push(meta.join(" · "), "");

  if (book.review.trim()) {
    lines.push("## Overall Review", "", book.review.trim(), "");
  }

  for (const c of book.chapters) {
    lines.push(`## Chapter ${c.number}${c.title ? `: ${c.title}` : ""}`, "");
    for (const def of CHAPTER_SECTIONS) {
      const value = c.sections[def.key]?.trim();
      if (value) lines.push(`### ${def.icon} ${def.label}`, "", value, "");
    }
  }

  lines.push("---", "", `_Exported from Second Shelf._`);
  return lines.join("\n");
}
