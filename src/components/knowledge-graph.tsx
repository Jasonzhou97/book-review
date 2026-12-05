"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { GraphNode, GraphLink } from "@/lib/types-graph";
import { cn } from "@/lib/utils";

interface Pos {
  x: number;
  y: number;
}

const WIDTH = 900;
const HEIGHT = 560;

/** Split a title into at most two ~20-char lines on word boundaries. */
function labelLines(title: string, max = 20): string[] {
  const words = title.trim().split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    if (!line) line = w;
    else if ((line + " " + w).length <= max) line += " " + w;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  if (lines.length <= 2) return lines;
  const second = lines.slice(1).join(" ");
  return [lines[0], second.length > max ? second.slice(0, max - 1).trimEnd() + "…" : second];
}

/**
 * A compact, dependency-free force-directed layout. Nodes repel each other,
 * links pull connected books together, and everything is gently centered.
 * The simulation runs once on mount and settles into a stable arrangement.
 */
function simulate(nodes: GraphNode[], links: GraphLink[]): Map<string, Pos> {
  const pos = new Map<string, Pos>();
  const n = nodes.length;
  nodes.forEach((node, i) => {
    const angle = (i / n) * Math.PI * 2;
    pos.set(node.slug, {
      x: WIDTH / 2 + Math.cos(angle) * 200,
      y: HEIGHT / 2 + Math.sin(angle) * 160,
    });
  });

  const linkPairs = links.map((l) => [l.source, l.target] as const);

  for (let iter = 0; iter < 260; iter++) {
    const force = new Map<string, Pos>();
    nodes.forEach((node) => force.set(node.slug, { x: 0, y: 0 }));

    // Repulsion
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const a = pos.get(nodes[i].slug)!;
        const b = pos.get(nodes[j].slug)!;
        let dx = a.x - b.x;
        let dy = a.y - b.y;
        let dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const rep = 9000 / (dist * dist);
        dx = (dx / dist) * rep;
        dy = (dy / dist) * rep;
        const fa = force.get(nodes[i].slug)!;
        const fb = force.get(nodes[j].slug)!;
        fa.x += dx;
        fa.y += dy;
        fb.x -= dx;
        fb.y -= dy;
      }
    }

    // Attraction along links
    for (const [s, t] of linkPairs) {
      const a = pos.get(s);
      const b = pos.get(t);
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const attr = (dist - 150) * 0.02;
      const fx = (dx / dist) * attr;
      const fy = (dy / dist) * attr;
      force.get(s)!.x += fx;
      force.get(s)!.y += fy;
      force.get(t)!.x -= fx;
      force.get(t)!.y -= fy;
    }

    // Apply + gentle centering
    const damping = 0.85;
    nodes.forEach((node) => {
      const p = pos.get(node.slug)!;
      const f = force.get(node.slug)!;
      p.x += Math.max(-20, Math.min(20, f.x)) * damping;
      p.y += Math.max(-20, Math.min(20, f.y)) * damping;
      p.x += (WIDTH / 2 - p.x) * 0.008;
      p.y += (HEIGHT / 2 - p.y) * 0.008;
      p.x = Math.max(60, Math.min(WIDTH - 60, p.x));
      p.y = Math.max(50, Math.min(HEIGHT - 50, p.y));
    });
  }
  return pos;
}

export function KnowledgeGraph({
  nodes,
  links,
}: {
  nodes: GraphNode[];
  links: GraphLink[];
}) {
  const router = useRouter();
  const [hovered, setHovered] = React.useState<string | null>(null);
  const positions = React.useMemo(() => simulate(nodes, links), [nodes, links]);

  // On narrow screens the graph keeps a readable minimum width and scrolls
  // sideways; start it centred, since the layout is centred.
  const scrollRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const el = scrollRef.current;
    if (el && el.scrollWidth > el.clientWidth) {
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    }
  }, []);

  const neighbors = React.useMemo(() => {
    const map = new Map<string, Set<string>>();
    nodes.forEach((n) => map.set(n.slug, new Set()));
    links.forEach((l) => {
      map.get(l.source)?.add(l.target);
      map.get(l.target)?.add(l.source);
    });
    return map;
  }, [nodes, links]);

  const isDim = (slug: string) =>
    hovered !== null && hovered !== slug && !neighbors.get(hovered)?.has(slug);

  const linkActive = (l: GraphLink) =>
    hovered === l.source || hovered === l.target;

  if (nodes.length === 1) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/40 p-12 text-center text-muted-foreground">
        Add more books to start seeing connections between ideas.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
      <div ref={scrollRef} className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-auto w-full min-w-[680px]"
        >
          {links.map((l, i) => {
            const a = positions.get(l.source);
            const b = positions.get(l.target);
            if (!a || !b) return null;
            const active = linkActive(l);
            return (
              <g key={i}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="currentColor"
                  className={cn(
                    "text-border transition-opacity",
                    hovered && !active ? "opacity-20" : "opacity-100",
                  )}
                  strokeWidth={active ? 2 : 1}
                />
                {active && (
                  <text
                    x={(a.x + b.x) / 2}
                    y={(a.y + b.y) / 2 - 4}
                    textAnchor="middle"
                    className="fill-muted-foreground text-[10px]"
                  >
                    {l.reason}
                  </text>
                )}
              </g>
            );
          })}

          {nodes.map((node) => {
            const p = positions.get(node.slug)!;
            const dim = isDim(node.slug);
            const r = 10 + Math.min(node.chapterCount, 12) * 1.6;
            return (
              <g
                key={node.slug}
                transform={`translate(${p.x} ${p.y})`}
                className="cursor-pointer"
                onMouseEnter={() => setHovered(node.slug)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => router.push(`/book/${node.slug}`)}
              >
                <motion.circle
                  r={r}
                  className={cn(
                    "transition-all",
                    hovered === node.slug
                      ? "fill-primary"
                      : "fill-primary/70",
                  )}
                  animate={{ opacity: dim ? 0.25 : 1 }}
                  stroke="hsl(var(--background))"
                  strokeWidth={3}
                />
                <title>{node.title}</title>
                <text
                  y={r + 14}
                  textAnchor="middle"
                  className={cn(
                    "pointer-events-none fill-foreground text-[11px] font-medium transition-opacity",
                    dim && "opacity-25",
                  )}
                >
                  {labelLines(node.title).map((line, i) => (
                    <tspan key={i} x={0} dy={i === 0 ? 0 : 13}>
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
        <span>
          {nodes.length} books · {links.length} connections
        </span>
        <span>Circle size reflects chapter count · click to open</span>
      </div>
    </div>
  );
}
