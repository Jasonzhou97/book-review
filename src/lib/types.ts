export type ReadingStatus = "reading" | "completed" | "queue";

export const STATUS_LABELS: Record<ReadingStatus, string> = {
  reading: "Reading",
  completed: "Completed",
  queue: "Queue",
};

/** A structured section within a chapter review. */
export interface ChapterSectionDef {
  key: string;
  label: string;
  icon: string;
  placeholder: string;
}

/**
 * The canonical, ordered set of sections every chapter review is built from.
 * Sections are serialized to Markdown as `## {icon} {label}` headings so that
 * the underlying files stay perfectly human-readable and hand-editable.
 */
export const CHAPTER_SECTIONS: ChapterSectionDef[] = [
  {
    key: "takeaways",
    label: "Key Takeaways",
    icon: "⭐",
    placeholder: "3–5 concise lessons from this chapter…",
  },
  {
    key: "ideas",
    label: "Ideas That Stood Out",
    icon: "💡",
    placeholder: "Interesting concepts, surprising facts, or memorable moments…",
  },
  {
    key: "learned",
    label: "What I Learned",
    icon: "🧠",
    placeholder: "Personal lessons and mindset changes…",
  },
  {
    key: "connections",
    label: "Connections",
    icon: "🔄",
    placeholder: "Links to previous chapters, other books, history, work, life…",
  },
  {
    key: "agree",
    label: "Things I Agree With",
    icon: "⚔️",
    placeholder: "Points you strongly agree with…",
  },
  {
    key: "question",
    label: "Things I Question",
    icon: "❓",
    placeholder: "Ideas that seem weak or deserve further investigation…",
  },
  {
    key: "quotes",
    label: "Memorable Quotes",
    icon: "📌",
    placeholder: "Important quotations worth keeping…",
  },
  {
    key: "applications",
    label: "Practical Applications",
    icon: "🚀",
    placeholder: "How to apply these lessons in life, work, or decisions…",
  },
];

export const SECTION_BY_KEY = Object.fromEntries(
  CHAPTER_SECTIONS.map((s) => [s.key, s]),
);

export type ChapterSections = Record<string, string>;

export interface Chapter {
  /** filename-safe id, e.g. "chapter-01" */
  id: string;
  number: number;
  title: string;
  difficulty: number; // 1–5, 0 = unrated
  tags: string[];
  updated: string; // ISO
  sections: ChapterSections;
}

export interface BookMeta {
  slug: string;
  title: string;
  author: string;
  cover: string;
  genre: string;
  tags: string[];
  rating: number; // 0–5, supports halves
  status: ReadingStatus;
  favorite: boolean;
  startDate: string;
  finishDate: string;
  created: string;
  updated: string;
  /** slugs of related books */
  connections: string[];
}

export interface Book extends BookMeta {
  /** overall review markdown (the metadata.md body) */
  review: string;
  chapters: Chapter[];
}

/** Lightweight card used in library/dashboard listings. */
export interface BookSummary extends BookMeta {
  chapterCount: number;
  excerpt: string;
}

export interface SearchHit {
  bookSlug: string;
  bookTitle: string;
  bookAuthor: string;
  kind: "book" | "review" | "chapter" | "section" | "tag";
  chapterId?: string;
  chapterNumber?: number;
  sectionKey?: string;
  title: string;
  snippet: string;
}
