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
- **AI assist** (optional) — an ✨ button on each chapter and on the overall review that uses Claude to **Improve** (fix grammar and clarity while preserving your voice, structure, and meaning) or **Summarize** your notes. Requires a Claude API key — see below.
- **Command palette** — `⌘K` (or `Ctrl+K`) to search everything and jump anywhere. `⌘N` for a new book.
- **Autosave** — Every edit saves to disk automatically as you type.
- **Export** — Any book to Markdown, JSON, or PDF (print).
- **Sync to Google Drive** (optional) — a per-book button that saves the review as a **formatted Google Doc** (headings, bold, bullet lists — not raw Markdown) in a folder in your own Drive; re-syncing overwrites the same doc instead of duplicating it. Requires a one-time Google OAuth setup — see below.
- **Light & dark mode**, responsive, keyboard-friendly, distraction-free.

## Configuration

All configuration and secrets come from environment variables. Nothing sensitive is in the source code. Next.js loads `.env.local` automatically.

```bash
cp .env.local.example .env.local   # then fill in the values you need
```

| Variable | Required for | Secret? | Default |
| --- | --- | --- | --- |
| `ANTHROPIC_API_KEY` | AI assist | **yes** | none |
| `ANTHROPIC_MODEL` | AI assist | no | `claude-opus-4-8` |
| `GOOGLE_CLIENT_ID` | Drive sync | no | none |
| `GOOGLE_CLIENT_SECRET` | Drive sync | **yes** | none |
| `GOOGLE_REDIRECT_URI` | Drive sync | no | `http://localhost:3000/api/google/callback` |
| `GOOGLE_DRIVE_FOLDER` | Drive sync | no | `Second Shelf Book Reviews` |

Every variable is read in one place, [`src/lib/env.ts`](src/lib/env.ts). That module is server-only, so secrets can never end up in the browser bundle. `.env*` files (except the example), `.google-drive.json` and `books/` are gitignored. Both features are optional: the app works fully without any of them.

## AI assist (optional)

The ✨ **AI assist** buttons call the Claude API directly from your machine. To enable them:

1. Copy `.env.local.example` to `.env.local`.
2. Add your key: `ANTHROPIC_API_KEY=sk-ant-...` (get one at [console.anthropic.com](https://console.anthropic.com/settings/keys)).
3. Restart the app (`npm run dev`).

Defaults to `claude-opus-4-8`; set `ANTHROPIC_MODEL` (e.g. `claude-sonnet-5` or `claude-haiku-4-5`) to use a cheaper/faster model. **Improve** rewrites in place (your notes are plain Markdown, so nothing is unrecoverable); **Summarize** is copy-only. The feature is entirely optional — the app works fully without a key.

## Google Drive sync (optional)

The per-book ☁️ **Drive** button saves a book's review as a **formatted Google Doc** into a folder in **your own** Google Drive. The review is converted to a clean document (Title, Headings, bold, bullet lists) rather than a raw `.md` file. It uses OAuth with the least-privilege `drive.file` scope — the app can only see and manage files it creates, never the rest of your Drive. Re-syncing a book overwrites its existing doc (matched by a private tag on the file), so you never get duplicates.

One-time setup:

1. In the [Google Cloud Console](https://console.cloud.google.com/apis/library/drive.googleapis.com), create a project and **enable the Google Drive API**.
2. Under **Credentials → Create credentials → OAuth client ID**, pick **Web application** and add the redirect URI `http://localhost:3000/api/google/callback` (or your `GOOGLE_REDIRECT_URI`).
3. Put the client ID and secret in `.env.local`:
   ```
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   ```
4. Restart the app, open any book, and click **Drive → Connect Google Drive**.

Your refresh token is stored locally in a gitignored `.google-drive.json`. Click **Disconnect** (or delete that file) to revoke. Change the target folder name with `GOOGLE_DRIVE_FOLDER`.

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
