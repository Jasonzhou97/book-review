import Link from "next/link";
import { BookX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <BookX className="h-8 w-8" />
      </span>
      <h1 className="mt-6 font-serif text-2xl font-semibold">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-2 text-muted-foreground">
        The book may have been deleted or the link is out of date.
      </p>
      <Link href="/" className="mt-6">
        <Button variant="primary">Back to dashboard</Button>
      </Link>
    </div>
  );
}
