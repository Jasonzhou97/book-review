"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  addChapter as _addChapter,
  createBook as _createBook,
  deleteBook as _deleteBook,
  deleteChapter as _deleteChapter,
  getBook as _getBook,
  reorderChapters as _reorderChapters,
  updateBookMeta as _updateBookMeta,
  updateBookReview as _updateBookReview,
  updateChapter as _updateChapter,
} from "@/lib/storage";
import { searchLibrary } from "@/lib/search";
import { runAiAssist, AiInput, AiResult } from "@/lib/ai";
import { bookToMarkdown } from "@/lib/book-markdown";
import {
  getStatus,
  syncBook,
  DriveStatus,
  SyncResult,
} from "@/lib/google-drive";
import { BookMeta, Chapter, SearchHit } from "@/lib/types";

export async function createBookAction(
  input: Partial<BookMeta>,
): Promise<string> {
  const slug = await _createBook(input);
  revalidatePath("/");
  revalidatePath("/library");
  return slug;
}

export async function createBookAndRedirect(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const author = String(formData.get("author") ?? "").trim();
  const status = String(formData.get("status") ?? "reading") as
    | BookMeta["status"];
  if (!title) return;
  const slug = await _createBook({ title, author, status });
  revalidatePath("/");
  revalidatePath("/library");
  redirect(`/book/${slug}`);
}

export async function updateBookMetaAction(
  slug: string,
  patch: Partial<BookMeta>,
) {
  await _updateBookMeta(slug, patch);
  revalidatePath(`/book/${slug}`);
  revalidatePath("/");
  revalidatePath("/library");
}

export async function updateBookReviewAction(slug: string, review: string) {
  await _updateBookReview(slug, review);
  revalidatePath(`/book/${slug}`);
}

export async function deleteBookAction(slug: string) {
  await _deleteBook(slug);
  revalidatePath("/");
  revalidatePath("/library");
  redirect("/library");
}

export async function addChapterAction(slug: string, title?: string) {
  const id = await _addChapter(slug, { title });
  revalidatePath(`/book/${slug}`);
  return id;
}

export async function updateChapterAction(
  slug: string,
  chapterId: string,
  patch: Partial<Omit<Chapter, "id" | "number">>,
) {
  await _updateChapter(slug, chapterId, patch);
  revalidatePath(`/book/${slug}`);
}

export async function deleteChapterAction(slug: string, chapterId: string) {
  await _deleteChapter(slug, chapterId);
  revalidatePath(`/book/${slug}`);
}

export async function reorderChaptersAction(slug: string, orderedIds: string[]) {
  await _reorderChapters(slug, orderedIds);
  revalidatePath(`/book/${slug}`);
}

export async function searchAction(query: string): Promise<SearchHit[]> {
  return searchLibrary(query);
}

export async function aiAssistAction(input: AiInput): Promise<AiResult> {
  return runAiAssist(input);
}

export async function driveStatusAction(): Promise<DriveStatus> {
  return getStatus();
}

export async function syncBookToDriveAction(slug: string): Promise<SyncResult> {
  const book = await _getBook(slug);
  if (!book) return { ok: false, error: "Book not found." };
  return syncBook(slug, book.title, bookToMarkdown(book));
}

export async function disconnectDriveAction(): Promise<void> {
  const { disconnect } = await import("@/lib/google-drive");
  await disconnect();
}
