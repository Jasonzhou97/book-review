"use client";

import * as React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({
  value,
  onChange,
  size = 16,
  className,
}: {
  value: number;
  onChange?: (v: number) => void;
  size?: number;
  className?: string;
}) {
  const [hover, setHover] = React.useState<number | null>(null);
  const display = hover ?? value;
  const interactive = Boolean(onChange);

  return (
    <div
      className={cn("inline-flex items-center gap-0.5", className)}
      onMouseLeave={() => setHover(null)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = display >= star;
        const half = !filled && display >= star - 0.5;
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            onMouseMove={(e) => {
              if (!interactive) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const isLeft = e.clientX - rect.left < rect.width / 2;
              setHover(isLeft ? star - 0.5 : star);
            }}
            onClick={() => onChange?.(display === star ? star : display)}
            className={cn(
              "relative transition-transform",
              interactive && "hover:scale-110 cursor-pointer",
            )}
          >
            <Star
              width={size}
              height={size}
              className="text-muted-foreground/30"
              fill="currentColor"
            />
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: filled ? "100%" : half ? "50%" : "0%" }}
            >
              <Star
                width={size}
                height={size}
                className="text-amber-400"
                fill="currentColor"
              />
            </span>
          </button>
        );
      })}
    </div>
  );
}
