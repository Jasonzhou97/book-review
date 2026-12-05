import { cn } from "@/lib/utils";

// A deterministic warm gradient derived from the title, used when a book has
// no cover image so the library still looks intentional and colorful.
//
// Applied as an inline `background-image` rather than Tailwind `from-*/to-*`
// classes: those rely on a chain of CSS custom properties that some browsers
// and dark-mode extensions drop, leaving a blank tile with the title floating
// on the card background.
const GRADIENTS: [string, string][] = [
  ["#fb923c", "#f43f5e"], // orange → rose
  ["#fbbf24", "#ea580c"], // amber → orange
  ["#38bdf8", "#6366f1"], // sky → indigo
  ["#34d399", "#0d9488"], // emerald → teal
  ["#a78bfa", "#c026d3"], // violet → fuchsia
  ["#fb7185", "#db2777"], // rose → pink
  ["#22d3ee", "#2563eb"], // cyan → blue
  ["#a3e635", "#16a34a"], // lime → green
];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function BookCover({
  title,
  author,
  cover,
  className,
  compact = false,
}: {
  title: string;
  author?: string;
  cover?: string;
  className?: string;
  /** Small thumbnails: show a single initial instead of title + author. */
  compact?: boolean;
}) {
  if (cover) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={cover}
        alt={title}
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }

  const [from, to] = GRADIENTS[hash(title) % GRADIENTS.length];
  const style = {
    backgroundColor: to,
    backgroundImage: `linear-gradient(to bottom right, ${from}, ${to})`,
  };

  if (compact) {
    return (
      <div
        aria-hidden
        style={style}
        className={cn(
          "flex h-full w-full items-center justify-center font-serif text-lg font-semibold text-white/95",
          className,
        )}
      >
        {title.trim().charAt(0).toUpperCase() || "?"}
      </div>
    );
  }

  return (
    <div
      style={style}
      className={cn(
        "flex h-full w-full flex-col justify-between gap-2 p-3 text-white",
        className,
      )}
    >
      <span className="line-clamp-2 break-words text-[10px] font-semibold uppercase tracking-widest opacity-90">
        {author || " "}
      </span>
      <span className="line-clamp-5 break-words font-serif text-[15px] font-semibold leading-tight drop-shadow-sm">
        {title}
      </span>
    </div>
  );
}
