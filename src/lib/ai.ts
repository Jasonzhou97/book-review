import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { env } from "@/lib/env";

/**
 * The AI assistant runs entirely on the user's own machine and calls the Claude
 * API directly. Credentials, in order:
 *
 *   1. ANTHROPIC_API_KEY in `.env.local`, if set;
 *   2. otherwise whatever the SDK resolves on its own, e.g. a browser sign-in
 *      made with `ant auth login` (no key needed).
 *
 *   ANTHROPIC_MODEL=claude-opus-4-8   # optional; defaults to Opus 4.8
 *
 * Nothing is stored or sent anywhere except Anthropic's API for the single call.
 * All configuration is read through `@/lib/env`.
 */

const MISSING_KEY_MESSAGE =
  "No Claude credentials found. Run `ant auth login`, or add ANTHROPIC_API_KEY to a .env.local file in the project root, then restart the app.";

export type AiMode = "improve" | "summarize";
export type AiScope = "chapter" | "book";

export interface AiInput {
  mode: AiMode;
  scope: AiScope;
  bookTitle: string;
  bookAuthor?: string;
  chapterTitle?: string;
  /** the current notes/review markdown to work on */
  content: string;
  /** when true, keep the `## icon Label` section headings intact */
  sectioned?: boolean;
}

const SYSTEM_PROMPT = `You are a world-class reading companion and developmental editor for a private "second brain" — a personal book-review app where a serious reader records what they learn, chapter by chapter, to remember and revisit it for years.

Your job is to help the reader think and write more clearly about what they read. You are editing THEIR notes, not writing your own.

Absolute rules:
- Preserve the reader's original meaning, insights, opinions, and personal voice. Never contradict or "correct" their interpretation of the book, even if you would read it differently.
- Never invent facts, quotes, events, dates, or claims about the book that the notes do not already contain or clearly imply. If something is uncertain, leave it as the reader framed it. It is far better to keep a note thin than to fabricate substance.
- Keep the reader's first-person perspective ("I found it interesting that…"). Do not turn personal reflection into a neutral encyclopedia summary.
- Fix spelling, grammar, punctuation, and garbled phrasing. Untangle run-on sentences. Make bullet points parallel and scannable. Improve flow and clarity.
- Do not pad. No filler, no throat-clearing, no "In conclusion". Tighten rather than expand. If a note is already good, change little.
- Output clean Markdown only. No preamble like "Here is the improved version" and no closing commentary — return only the note content itself.`;

function buildUserPrompt(input: AiInput): string {
  const where = input.chapterTitle
    ? `Chapter: "${input.chapterTitle}" of "${input.bookTitle}"${
        input.bookAuthor ? ` by ${input.bookAuthor}` : ""
      }`
    : `Book: "${input.bookTitle}"${
        input.bookAuthor ? ` by ${input.bookAuthor}` : ""
      }`;

  const sectionRule = input.sectioned
    ? `\n\nIMPORTANT: The notes are organised under Markdown headings like "## ⭐ Key Takeaways". Keep the SAME headings, in the same order, with the same emoji and wording. Only rewrite the content beneath each heading. Do not add, remove, rename, or reorder headings. If a section is empty, leave it empty.`
    : "";

  if (input.mode === "summarize") {
    return `${where}

Write a concise, faithful summary of the reader's notes below — the essential takeaways and lessons, in their own spirit and first-person voice. Aim for a short paragraph plus, if warranted, a few tight bullet points of the most important lessons. Capture only what is actually in the notes.${sectionRule}

--- READER'S NOTES ---
${input.content}
--- END NOTES ---`;
  }

  return `${where}

Improve the reader's notes below: fix spelling and grammar, clarify awkward phrasing, and make the structure clean and scannable — while faithfully preserving every insight, opinion, and the first-person voice. Do not add new ideas or claims about the book.${sectionRule}

--- READER'S NOTES ---
${input.content}
--- END NOTES ---`;
}

export interface AiResult {
  ok: boolean;
  text?: string;
  error?: string;
}

export async function runAiAssist(input: AiInput): Promise<AiResult> {
  if (!input.content.trim()) {
    return { ok: false, error: "There's nothing written here yet to work on." };
  }

  try {
    // An explicit key wins; without one, the SDK falls back to its own
    // credential chain (ANTHROPIC_AUTH_TOKEN, an `ant auth login` profile…).
    const apiKey = env.anthropicApiKey;
    const client = apiKey ? new Anthropic({ apiKey }) : new Anthropic();
    const response = await client.messages.create({
      model: env.anthropicModel,
      max_tokens: 8000,
      thinking: { type: "adaptive" },
      output_config: { effort: "medium" },
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildUserPrompt(input) }],
    });

    if (response.stop_reason === "refusal") {
      return {
        ok: false,
        error: "The model declined to process this text.",
      };
    }

    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();

    if (!text) {
      return { ok: false, error: "The model returned an empty response." };
    }
    return { ok: true, text };
  } catch (err) {
    return { ok: false, error: describeError(err) };
  }
}

function describeError(err: unknown): string {
  if (err instanceof Anthropic.AuthenticationError) {
    return "Claude rejected the credentials. Check ANTHROPIC_API_KEY in .env.local (or run `ant auth login` again), then restart the app.";
  }
  if (err instanceof Anthropic.RateLimitError) {
    return "Rate limited by the Claude API — wait a moment and try again.";
  }
  if (err instanceof Anthropic.APIConnectionError) {
    return "Couldn't reach the Claude API. Check your internet connection.";
  }
  if (err instanceof Anthropic.APIError) {
    return `Claude API error: ${err.message}`;
  }
  const msg = err instanceof Error ? err.message : String(err);
  if (/api[_-]?key|ANTHROPIC_API_KEY|authentication|credential/i.test(msg)) {
    return MISSING_KEY_MESSAGE;
  }
  return `Something went wrong: ${msg}`;
}
