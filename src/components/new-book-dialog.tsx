"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/primitives";
import { createBookAction } from "@/app/actions";
import { ReadingStatus } from "@/lib/types";

export function NewBookDialog({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
}) {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [author, setAuthor] = React.useState("");
  const [status, setStatus] = React.useState<ReadingStatus>("reading");
  const [pending, startTransition] = React.useTransition();

  const submit = () => {
    if (!title.trim()) return;
    startTransition(async () => {
      const slug = await createBookAction({ title, author, status });
      setOpen(false);
      setTitle("");
      setAuthor("");
      router.push(`/book/${slug}`);
    });
  };

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title="Add a book"
      description="Start a new review. You can fill in the details later."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="space-y-4"
      >
        <div className="space-y-1.5">
          <Label>Title</Label>
          <Input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. The Strategists"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Author</Label>
          <Input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="e.g. Phillips Payson O'Brien"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value as ReadingStatus)}
          >
            <option value="reading">Reading</option>
            <option value="completed">Completed</option>
            <option value="queue">Queue</option>
          </Select>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setOpen(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={!title.trim() || pending}
          >
            {pending ? "Creating…" : "Create book"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
