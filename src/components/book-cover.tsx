import { cn } from "@/lib/utils";

// A deterministic warm gradient derived from the title, used when a book has
// no cover image so the library still looks intentional and colorful.
const GRADIENTS = [
  "from-orange-400/80 to-rose-500/80",
  "from-amber-400/80 to-orange-600/80",
  "from-sky-400/80 to-indigo-500/80",
  "from-emerald-400/80 to-teal-600/80",
  "from-violet-400/80 to-fuchsia-600/80",
  "from-rose-400/80 to-pink-600/80",
  "from-cyan-400/80 to-blue-600/80",
  "from-lime-400/80 to-green-600/80",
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
}: {
  title: string;
  author?: string;
  cover?: string;
  className?: string;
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

  const gradient = GRADIENTS[hash(title) % GRADIENTS.length];
  return (
    <div
      className={cn(
        "flex h-full w-full flex-col justify-between bg-gradient-to-br p-3 text-white",
        gradient,
        className,
      )}
    >
      <span className="text-[10px] font-semibold uppercase tracking-widest opacity-80">
        {author || " "}
      </span>
      <span className="line-clamp-4 font-serif text-[15px] font-semibold leading-tight drop-shadow-sm">
        {title}
      </span>
    </div>
  );
}
