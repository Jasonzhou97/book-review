export interface GraphNode {
  slug: string;
  title: string;
  author: string;
  cover: string;
  tags: string[];
  chapterCount: number;
}

export interface GraphLink {
  source: string;
  target: string;
  reason: string;
}
