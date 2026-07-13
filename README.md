# Second Shelf

A local-first personal book review app for **deep learning and long-term retention** —
a private "second brain" for the books you read. No accounts, no cloud, no database.
Every note lives on your machine as a plain Markdown file you fully own.

Inspired by Notion, Readwise, Obsidian, and Arc — but optimised for reflection, not sharing.

## Getting started

```bash
npm install
npm run dev
```

Then open **http://localhost:3000**.

To create an optimised build:

```bash
npm run build && npm start
```

## How your data is stored

Everything is stored as human-readable Markdown in the `books/` folder — one directory
per book:

```
books/
└── the-strategists/
    ├── metadata.md      # frontmatter (title, author, rating, tags…) + overall review
    ├── chapter-01.md    # one file per chapter, with structured sections
    ├── chapter-02.md
    └── …
```

Each chapter file uses plain `## Heading` sections, so you can read or edit them in any
text editor and the app will load your changes:

```markdown
---
number: 1
title: "Churchill — Early Life & War Experience"
difficulty: 2
tags: [churchill, formative years]
---

## ⭐ Key Takeaways
- …

## 💡 Ideas That Stood Out
- …
```

**Backups** are trivial: copy the `books/` folder, or keep it in a private Git repo.

## Features

- **Dashboard** — Continue reading, recently learned insights, favourites, topics.
- **Library** — Grid & list views, filter by status/topic, sort, instant client-side search.
- **Book pages** — Editable cover/rating/status/tags, an overall-review notebook, and
  collapsible, drag-to-reorder chapter reviews with eight structured sections each.
- **Knowledge graph** — Books auto-connected by shared themes plus links you draw yourself.
- **Command palette** — `⌘K` (or `Ctrl+K`) to search everything and jump anywhere. `⌘N` for a new book.
- **Autosave** — Every edit saves to disk automatically as you type.
- **Export** — Any book to Markdown, JSON, or PDF (print).
- **Light & dark mode**, responsive, keyboard-friendly, distraction-free.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `⌘K` / `Ctrl+K` | Open command palette / search |
| `⌘N` / `Ctrl+N` | New book |
| `Esc` | Close palette / dialog |

## Tech

Next.js (App Router) · TypeScript · Tailwind CSS · Framer Motion · Lucide · cmdk ·
react-markdown. All storage is the local filesystem via server actions — no external
services, works fully offline.
