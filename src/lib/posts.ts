// Helpers for filtering, sorting, and grouping posts from the blog collection.
// Kept separate from page components so the logic can be unit tested without
// pulling in astro:content's runtime.

export type PostLike = {
  id: string;
  data: {
    title: string;
    description: string;
    pubDate: Date;
    updatedDate?: Date;
    type: 'essay' | 'note';
    tags: string[];
    draft: boolean;
    heroImage?: unknown;
  };
};

export function publishedPosts<T extends PostLike>(posts: T[]): T[] {
  return posts.filter((p) => !p.data.draft);
}

export function sortByDateDesc<T extends PostLike>(posts: T[]): T[] {
  return [...posts].sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );
}

export function collectTags(posts: PostLike[]): Array<{ name: string; count: number }> {
  const counts = new Map<string, number>();
  for (const post of publishedPosts(posts)) {
    for (const tag of post.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function postsByTag<T extends PostLike>(posts: T[], tag: string): T[] {
  return sortByDateDesc(publishedPosts(posts).filter((p) => p.data.tags.includes(tag)));
}
