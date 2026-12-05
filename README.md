# Second Shelf

A local-first book review app for **deep learning and long-term retention**: a private
"second brain" for the books you read, organised chapter by chapter.

There is no account system and no database. Every note is a plain Markdown file in a
`books/` folder on your own machine. Two optional extras talk to the internet only when
you set them up and use them: **AI assist** (Claude) and **Google Drive sync**.

- [Requirements](#requirements)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [Using the app](#using-the-app)
- [AI assist (optional)](#ai-assist-optional)
- [Google Drive sync (optional)](#google-drive-sync-optional)
- [How your data is stored](#how-your-data-is-stored)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Privacy and what leaves your machine](#privacy-and-what-leaves-your-machine)
- [Project structure](#project-structure)
- [Troubleshooting](#troubleshooting)

## Requirements

- **Node.js 18.17 or newer** (required by Next.js 14) and npm.
- The first `npm run dev` / `npm run build` needs internet access once, to download the
  fonts (Inter, Newsreader, JetBrains Mono via `next/font/google`).

## Quick start

```bash
git clone https://github.com/Jasonzhou97/book-review.git
cd book-review
npm install
cp .env.local.example .env.local   # optional: only needed for AI assist / Drive sync
npm run dev
```

Open **http://localhost:3000**. The `books/` folder is created automatically the first
time the app runs.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload on port 3000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build (run `npm run build` first) |

To use another port, run `npm run dev -- -p 3001`. If you use Drive sync, also set
`GOOGLE_REDIRECT_URI` to match (see [Configuration](#configuration)).

## Configuration

Everything configurable, including all secrets, comes from environment variables, and
nothing sensitive is in the source code. Next.js loads `.env.local` from the project
root automatically (no `dotenv` needed). **Restart the dev server after editing it.**

```bash
cp .env.local.example .env.local
```

| Variable | Used for | Secret? | Default |
| --- | --- | --- | --- |
| `ANTHROPIC_API_KEY` | AI assist | **yes** | none: falls back to an `ant auth login` sign-in |
| `ANTHROPIC_MODEL` | AI assist | no | `claude-opus-4-8` |
| `GOOGLE_CLIENT_ID` | Drive sync | no | none |
| `GOOGLE_CLIENT_SECRET` | Drive sync | **yes** | none |
| `GOOGLE_REDIRECT_URI` | Drive sync | no | `http://localhost:3000/api/google/callback` |
| `GOOGLE_DRIVE_FOLDER` | Drive sync | no | `Second Shelf Book Reviews` |

All of them are read in one place, [`src/lib/env.ts`](src/lib/env.ts). That module is
marked `server-only`, so the build fails if it is ever imported into browser code, and
secrets can't end up in the page bundle. Never give a secret a `NEXT_PUBLIC_` prefix.

The [`.gitignore`](.gitignore) keeps your private files out of git: every `.env*` file
except `.env.local.example`, the Drive token file `.google-drive.json`, and your
`books/` folder. Both integrations are optional: without any variables set, the app
works fully, and the AI and Drive buttons explain how to set themselves up.

## Using the app

### Add a book
Click **New book** (top bar), **Add a book** (sidebar), or choose **Add a new book** in
the command palette (`⌘K`). Enter a title, an optional author, and a status
(**Reading**, **Completed** or **Queue**; the default is Reading). The app creates
`books/<slug>/metadata.md` and opens the book. The slug comes from the title
(`The Strategists` → `the-strategists`; a duplicate title becomes `the-strategists-2`).

### Read mode and Edit mode
Book pages open in **read mode**, a clean, formatted view of your notes. Click **Edit**
(top right) to change anything, then **Done** to go back to reading. In edit mode you can:

- **Book details:** status, title, author, star rating (click the left half of a star
  for half ratings), **Add to favorites**, and topics (type a topic and press `Enter` or
  `,`; `Backspace` in an empty box removes the last one).
- **Details** button: cover image URL, genre, started/finished dates, and **Delete
  book**. Deleting asks for confirmation, then removes the book's folder from disk.
- **Overall review:** a free-form Markdown notebook for the whole book. Start from
  scratch (**Start writing**) or click **Use review template** to get headings for
  Overall Rating, Summary, Biggest Lessons, Ideas That Changed My Thinking, Favorite
  Quotes, Things I Disagree With, Actionable Takeaways, Who Should Read This, and Would I
  Re-read It?
- **Chapter reviews:** click **Add chapter**. Each chapter has a title, a 1–5
  **difficulty** rating, its own tags, and up to eight structured sections:
  ⭐ Key Takeaways · 💡 Ideas That Stood Out · 🧠 What I Learned · 🔄 Connections ·
  ⚔️ Things I Agree With · ❓ Things I Question · 📌 Memorable Quotes ·
  🚀 Practical Applications.
  Only sections with content are shown. Add others with the **+** buttons under the
  chapter.
  - Hover a section for **Preview** (see the formatted Markdown) and **Remove**.
    On touch screens these are always visible.
  - Drag the ⠿ handle to reorder chapters. Files are renumbered to match.
  - Click the trash icon, then **Confirm**, to delete a chapter.
- **Connections:** at the bottom of the page, click **Link a book** to connect related
  books. Links show up on the knowledge graph.

**Autosave:** every edit is saved to disk about 0.8 s after you stop typing. The
"Saving… / Saved" indicator next to each editor shows the status. There is no save
button.

### Dashboard (`/`)
- **Continue reading:** books with status Reading.
- **Recently learned:** the four most recently edited chapter takeaways (or "What I
  Learned" notes), linking straight to the chapter.
- **Recently reviewed:** the six most recently edited books.
- **Favorites**, then **Browse by topic** (every tag and genre in your library).

### Library (`/library`)
Filter by text (title, author or tag), status and topic, sort by recently edited, title
or rating, and switch between grid and list view. Filters can be linked directly, e.g.
`/library?status=reading` or `/library?tag=strategy`.

### Search
Press `⌘K` / `Ctrl+K` (or click the search bar) to open the command palette. It
searches book titles, authors, overall reviews, chapter titles, every chapter section
and tags (type at least 2 characters), and jumps straight to the matching chapter. It
also has shortcuts to Dashboard, Library, Connections and **Add a new book**.

### Knowledge graph (`/connections`)
Every book is a node, sized by its number of chapters. Lines join books you linked
yourself and books that share a tag or genre. Hover a book to highlight its links and
click it to open the book.

### Export
On a book page, **Export** offers **Markdown (.md)**, **JSON (.json)**, or
**Print / PDF** (your browser's print dialog; use *Save as PDF*).

### Theme
The sun/moon button in the top bar switches between light and dark mode. The app
follows your system setting until you choose one.

## AI assist (optional)

The ✨ **AI assist** button on the overall review, and the **AI** button on each chapter
(in edit mode), send *that* note to Claude and offer two modes:

- **Improve writing:** fixes spelling and grammar and makes the notes clearer while
  keeping your meaning, structure, section headings and first-person voice. Review the
  result, then **Apply** it (replacing the note) or **Copy** it.
- **Summarize:** distils the key takeaways. Copy only; your note isn't changed.

The prompts are in [`src/lib/ai.ts`](src/lib/ai.ts). The model is told never to invent
facts or quotes about the book.

### Setup
Calls are billed to a Claude Console account (separate from a claude.ai subscription).
Pick one:

1. **Sign in with the Anthropic CLI (no key to manage):** install it
   (`brew install anthropics/tap/ant` on macOS; other platforms: see the
   [CLI quickstart](https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart)),
   then run `ant auth login` and approve in the browser. Leave `ANTHROPIC_API_KEY` empty.
2. **Or use an API key:** create one at
   [platform.claude.com/settings/keys](https://platform.claude.com/settings/keys) and put
   it in `.env.local` as `ANTHROPIC_API_KEY=...`. A key always takes priority over a
   CLI sign-in.

Restart `npm run dev`, open a book, click **Edit**, then **AI assist**.

### Choosing a model
Set `ANTHROPIC_MODEL` in `.env.local`. The app sends adaptive thinking and an effort
level with every request ([`src/lib/ai.ts`](src/lib/ai.ts)), so the model must support
both:

| `ANTHROPIC_MODEL` | Notes |
| --- | --- |
| `claude-opus-4-8` | Default (used when the variable is unset) |
| `claude-opus-5-5` | Newest Opus, and cheaper per token than Opus 4.8 |
| `claude-sonnet-5-5` | Cheaper and faster |
| `claude-haiku-5-5` | Cheapest and fastest |

`claude-haiku-4-5` and older models **won't work**: they don't support adaptive thinking.

## Google Drive sync (optional)

The per-book **Drive** button (in the top-right of a book page) saves the **whole book**
as a formatted **Google Doc** in a folder in your own Drive. The doc includes the title,
author, rating, status, genre, tags, dates, the overall review, and every chapter's
sections, laid out with real headings, bold and lists (built by
[`src/lib/book-html.ts`](src/lib/book-html.ts)). Syncing again overwrites the same doc,
matched by a hidden tag on the file, so you never get duplicates.

It uses OAuth with the narrowest Drive scope, `drive.file`: the app can only see and
change files it created itself, never the rest of your Drive.

### One-time setup
1. In the [Google Cloud Console](https://console.cloud.google.com/apis/library/drive.googleapis.com),
   create (or pick) a project and **enable the Google Drive API**.
2. Configure the **OAuth consent screen**. For a personal **External** app left in
   *Testing* mode, add your own Google account under **Test users**, or Google will
   block the sign-in.
3. Go to **Credentials → Create credentials → OAuth client ID**, choose **Web
   application**, and add this **Authorized redirect URI**:
   `http://localhost:3000/api/google/callback`. If you set `GOOGLE_REDIRECT_URI`, add
   that value instead; it must match exactly.
4. Put the credentials in `.env.local`:
   ```
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   ```
5. Restart the app, open a book, and click **Drive → Connect Google Drive**. Approve
   access in the Google tab.
6. Click **Drive → Sync this book now**. The menu shows **Open in Google Drive** when it's
   done. While connected, the button reads **Sync to Drive** and shows a green dot.

If you click **Drive** before the credentials are set, the app shows these same steps,
with the redirect URI it is actually configured to use.

The OAuth routes are in [`src/app/api/google/`](src/app/api/google) and the Drive logic
is in [`src/lib/google-drive.ts`](src/lib/google-drive.ts). The long-lived refresh token
is stored locally in `.google-drive.json` (gitignored). **Disconnect** in the Drive menu
deletes that file. To revoke access on Google's side too, remove the app at
[myaccount.google.com/permissions](https://myaccount.google.com/permissions).

## How your data is stored

Everything lives in `books/` at the project root, one folder per book, all plain
Markdown with YAML frontmatter ([`src/lib/storage.ts`](src/lib/storage.ts)):

```
books/
└── the-strategists/
    ├── metadata.md      # book details (frontmatter) + the overall review (body)
    ├── chapter-01.md    # one file per chapter
    ├── chapter-02.md
    └── …
```

`metadata.md`:

```markdown
---
title: The Strategists
author: Phillips Payson O'Brien
cover: https://example.com/cover.jpg
genre: History
tags: [strategy, leadership]
rating: 4.5            # 0–5, halves allowed
status: reading        # reading | completed | queue
favorite: true
startDate: '2026-07-01'
finishDate: ''
connections: [on-desperate-ground]   # slugs of linked books
created: '2026-07-13T00:00:00.000Z'
updated: '2026-07-18T20:55:52.353Z'
---

## 📖 Summary
Your overall review, in free-form Markdown…
```

`chapter-01.md`:

```markdown
---
number: 1
title: Churchill — Early Life & War Experience
difficulty: 2          # 0 = unrated, 1–5
tags: [churchill, formative years]
updated: '2026-07-18T20:55:52.353Z'
---

## ⭐ Key Takeaways
- …

## 💡 Ideas That Stood Out
- …
```

You can edit these files in any text editor and the app picks up the changes on the
next page load. Chapter sections are matched by their heading **label** (the emoji is
optional, and empty sections aren't written). Text before the first recognised heading
goes into *Key Takeaways*, so nothing is lost. The section list is defined in
[`src/lib/types.ts`](src/lib/types.ts) and the parser is in
[`src/lib/markdown.ts`](src/lib/markdown.ts).

**Backups:** copy the `books/` folder, or keep it in its own *private* Git repository.
It is deliberately ignored by this one.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `⌘K` / `Ctrl+K` | Open or close the command palette (search) |
| `⌘N` / `Ctrl+N` | New book (only when not typing in a field; many browsers reserve this shortcut for a new window, so the **New book** button is the reliable route) |
| `Esc` | Close the palette or a dialog |
| `Enter` or `,` | Add the typed tag or topic |
| `Backspace` | In an empty tag box, remove the last tag |

## Privacy and what leaves your machine

- **By default, nothing leaves your machine.** Notes are read from and written to
  `books/` by Next.js server actions ([`src/app/actions.ts`](src/app/actions.ts)) on your
  own computer.
- **AI assist** sends the single note you're working on, plus the book and chapter
  title, to the Claude API, and only when you click a mode.
- **Drive sync** uploads the book you choose to *your* Google Drive, and only when you
  click **Sync**.
- **Cover images** are loaded by your browser from whatever URL you enter.

## Project structure

```
src/
├── app/
│   ├── page.tsx                 # Dashboard
│   ├── library/page.tsx         # Library
│   ├── connections/page.tsx     # Knowledge graph
│   ├── book/[slug]/page.tsx     # Book page
│   ├── actions.ts               # Server actions (create/update/delete, search, AI, Drive)
│   └── api/google/              # OAuth: auth, callback, disconnect
├── components/                  # UI (editors, cards, palette, graph, dialogs…)
└── lib/
    ├── env.ts                   # All environment variables (server-only)
    ├── storage.ts               # Reads/writes the books/ folder
    ├── markdown.ts              # Chapter sections ⇄ Markdown
    ├── search.ts                # Full-text search
    ├── ai.ts                    # Claude AI assist
    ├── google-drive.ts          # Drive OAuth + upload
    ├── book-html.ts             # Book → HTML for Google Docs
    └── book-markdown.ts         # Book → Markdown export
```

**Tech:** Next.js 14 (App Router, server actions) · React 18 · TypeScript · Tailwind CSS
· Framer Motion · cmdk · react-markdown · gray-matter · `@anthropic-ai/sdk` · `googleapis`.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| AI: "No Claude credentials found" | Run `ant auth login`, or set `ANTHROPIC_API_KEY` in `.env.local`, then restart `npm run dev` |
| AI: "Claude rejected the credentials" | The key is wrong or revoked, or the CLI sign-in has expired. Replace the key or run `ant auth login` again |
| AI: "Claude API error: … model …" | `ANTHROPIC_MODEL` isn't a model from the table above |
| AI: credit balance too low | Add credits to your Console organization under Billing |
| Drive button opens setup steps | `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` aren't set. Add them and restart |
| Google shows `redirect_uri_mismatch` | The redirect URI in Google Cloud must exactly match `GOOGLE_REDIRECT_URI` (default `http://localhost:3000/api/google/callback`), including the port |
| Google says access is blocked | Add your account as a **Test user** on the OAuth consent screen |
| Drive: "authorization expired or was revoked" | Click **Drive → Disconnect**, then connect again |
| Drive: "Google did not return a refresh token" | Remove the app at [myaccount.google.com/permissions](https://myaccount.google.com/permissions) and connect again |
| Edited `.env.local` but nothing changed | Restart the dev server; env files are only read at startup |
