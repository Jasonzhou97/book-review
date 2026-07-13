import { CHAPTER_SECTIONS, ChapterSections } from "./types";

/**
 * Serialize structured chapter sections into a single Markdown body using
 * `## {icon} {label}` headings. Only non-empty sections are written, keeping
 * files clean and readable. This is the on-disk representation of a chapter.
 */
export function sectionsToMarkdown(sections: ChapterSections): string {
  const blocks: string[] = [];
  for (const def of CHAPTER_SECTIONS) {
    const value = (sections[def.key] ?? "").trim();
    if (!value) continue;
    blocks.push(`## ${def.icon} ${def.label}\n\n${value}`);
  }
  return blocks.join("\n\n");
}

/**
 * Parse a chapter Markdown body back into structured sections. Recognizes
 * headings by their label (icon optional), so files edited by hand still load.
 * Any leading content before the first known heading is folded into the
 * first section so nothing is ever lost.
 */
export function markdownToSections(body: string): ChapterSections {
  const result: ChapterSections = {};
  for (const def of CHAPTER_SECTIONS) result[def.key] = "";

  if (!body.trim()) return result;

  const labelToKey = new Map(
    CHAPTER_SECTIONS.map((s) => [s.label.toLowerCase(), s.key]),
  );

  const lines = body.split("\n");
  let currentKey: string | null = null;
  let buffer: string[] = [];
  const preamble: string[] = [];

  const flush = () => {
    if (currentKey) {
      result[currentKey] = buffer.join("\n").trim();
    } else if (buffer.length) {
      preamble.push(...buffer);
    }
    buffer = [];
  };

  for (const line of lines) {
    const heading = line.match(/^##\s+(.*)$/);
    if (heading) {
      // Strip a leading emoji/icon and surrounding whitespace from the label.
      const raw = heading[1]
        .replace(/^[^a-zA-Z]+/, "")
        .trim()
        .toLowerCase();
      const matchedKey = labelToKey.get(raw);
      if (matchedKey) {
        flush();
        currentKey = matchedKey;
        continue;
      }
    }
    buffer.push(line);
  }
  flush();

  if (preamble.join("").trim()) {
    // Attach any orphaned preamble to the first section.
    const firstKey = CHAPTER_SECTIONS[0].key;
    result[firstKey] = [preamble.join("\n").trim(), result[firstKey]]
      .filter(Boolean)
      .join("\n\n");
  }

  return result;
}

export function chapterHasContent(sections: ChapterSections): boolean {
  return Object.values(sections).some((v) => v.trim().length > 0);
}
