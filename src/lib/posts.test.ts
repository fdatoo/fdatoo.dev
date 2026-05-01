import { describe, it, expect } from 'vitest';
import {
  publishedPosts,
  sortByDateDesc,
  collectTags,
  postsByTag,
  type PostLike,
} from './posts';

const make = (overrides: Partial<PostLike['data']> & { id: string }): PostLike => ({
  id: overrides.id,
  data: {
    title: overrides.title ?? 't',
    description: overrides.description ?? 'd',
    pubDate: overrides.pubDate ?? new Date('2026-01-01'),
    updatedDate: overrides.updatedDate,
    type: overrides.type ?? 'note',
    tags: overrides.tags ?? [],
    draft: overrides.draft ?? false,
    heroImage: overrides.heroImage,
  },
});

describe('publishedPosts', () => {
  it('excludes drafts', () => {
    const posts = [
      make({ id: 'a', draft: false }),
      make({ id: 'b', draft: true }),
    ];
    expect(publishedPosts(posts).map((p) => p.id)).toEqual(['a']);
  });
});

describe('sortByDateDesc', () => {
  it('sorts newest first', () => {
    const posts = [
      make({ id: 'old', pubDate: new Date('2026-01-01') }),
      make({ id: 'new', pubDate: new Date('2026-03-01') }),
      make({ id: 'mid', pubDate: new Date('2026-02-01') }),
    ];
    expect(sortByDateDesc(posts).map((p) => p.id)).toEqual(['new', 'mid', 'old']);
  });
});

describe('collectTags', () => {
  it('returns unique tags with counts, sorted alphabetically', () => {
    const posts = [
      make({ id: 'a', tags: ['rust', 'systems'] }),
      make({ id: 'b', tags: ['rust', 'meta'] }),
      make({ id: 'c', tags: ['systems'] }),
    ];
    expect(collectTags(posts)).toEqual([
      { name: 'meta', count: 1 },
      { name: 'rust', count: 2 },
      { name: 'systems', count: 2 },
    ]);
  });

  it('skips draft posts when collecting tags', () => {
    const posts = [
      make({ id: 'a', tags: ['rust'], draft: false }),
      make({ id: 'b', tags: ['secret'], draft: true }),
    ];
    expect(collectTags(posts).map((t) => t.name)).toEqual(['rust']);
  });
});

describe('postsByTag', () => {
  it('returns posts whose tags include the given name, sorted by date desc', () => {
    const posts = [
      make({ id: 'a', tags: ['rust'], pubDate: new Date('2026-01-01') }),
      make({ id: 'b', tags: ['rust', 'meta'], pubDate: new Date('2026-03-01') }),
      make({ id: 'c', tags: ['meta'], pubDate: new Date('2026-02-01') }),
    ];
    expect(postsByTag(posts, 'rust').map((p) => p.id)).toEqual(['b', 'a']);
  });

  it('excludes drafts', () => {
    const posts = [
      make({ id: 'a', tags: ['rust'], draft: false }),
      make({ id: 'b', tags: ['rust'], draft: true }),
    ];
    expect(postsByTag(posts, 'rust').map((p) => p.id)).toEqual(['a']);
  });
});
