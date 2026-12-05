import { ReadingStatus, STATUS_LABELS } from "@/lib/types";
import { cn } from "@/lib/utils";

const styles: Record<ReadingStatus, string> = {
  reading:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
  completed:
    "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/20",
  queue:
    "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/20",
};

export function StatusPill({
  status,
  className,
}: {
  status: ReadingStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium",
        styles[status],
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status]}
    </span>
  );
}
