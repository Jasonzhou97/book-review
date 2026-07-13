import Link from "next/link";
import { Hash } from "lucide-react";

export function TagCloud({ tags }: { tags: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <Link
          key={tag}
          href={`/library?tag=${encodeURIComponent(tag)}`}
          className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-foreground"
        >
          <Hash className="h-3 w-3" />
          {tag}
        </Link>
      ))}
    </div>
  );
}
