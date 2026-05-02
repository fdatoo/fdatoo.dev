# Homepage Projects Section — Design

## Goal

Add a `Projects` section to the homepage between the intro header and the post feed, showcasing two open-source projects (FBI and Switchyard) with icon + tagline cards. The section should match the existing minimal, text-forward visual language of the site and respect the post feed's vertical reading rhythm.

## Layout

- The section sits inside the existing `container container-prose` on `src/pages/index.astro`, between `.intro` and `.feed`.
- A small uppercase muted **"Projects"** eyebrow appears above the cards, providing wayfinding without making the page feel sectioned-up. The post feed has no equivalent heading.
- Each card is a horizontal row: square icon on the left (~64px, ~12px border-radius to preserve the app-icon shape), name + tagline stacked on the right.
- Cards are stacked vertically with `border-top` separators, matching the existing `PostCard` essay variant rhythm.
- Hover state: project name shifts to `var(--accent)`, mirroring `PostCard`.
- The whole card is a single `<a>` element linking to the GitHub repo, with `target="_blank"` and `rel="noopener"`.

## Components and data

### `src/lib/projects.ts` (new)

Exports a typed `projects` array. Keeping the data in its own module makes future additions a one-line change and keeps `index.astro` focused on layout.

```ts
import type { ImageMetadata } from 'astro';
import fbiIcon from '../assets/projects/fbi.png';
import switchyardIcon from '../assets/projects/switchyard.png';

export interface Project {
  name: string;
  tagline: string;
  href: string;
  icon: ImageMetadata;
}

export const projects: Project[] = [
  {
    name: 'FBI',
    tagline: 'Run unattended Claude Code agents in ephemeral Docker containers, orchestrated from the browser.',
    href: 'https://github.com/fdatoo/fbi',
    icon: fbiIcon,
  },
  {
    name: 'Switchyard',
    tagline: 'Self-hosted home automation built on an append-only event log, so every trigger is traceable.',
    href: 'https://github.com/fdatoo/switchyard',
    icon: switchyardIcon,
  },
];
```

### `src/components/ProjectCard.astro` (new)

Single card component, takes one `Project` as prop. Uses Astro's `<Image>` for icon optimization (responsive `densities`, lazy by default). Visual structure:

- Outer `<a>` with `card` class, `target="_blank" rel="noopener"`
- `<Image>` icon, fixed `width={64} height={64}`, `densities={[1, 2, 3]}`, rounded corners
- `<div>` for text containing `<h3 class="name">` and `<p class="tagline">`

Styling parallels `PostCard.astro` patterns (border-top, hover accent on the title). No external metadata (stars, language) — keeps the section calm and avoids a build-time GitHub fetch.

### `src/pages/index.astro` (edit)

- Import `projects` and `ProjectCard`.
- Insert a new `<section class="projects">` between `.intro` header and the `.feed` div containing posts.
- The new section contains:
  - `<h2 class="eyebrow">Projects</h2>` — small uppercase muted label
  - One `<ProjectCard>` per entry in `projects`
- Add CSS for `.eyebrow` (uppercase, small, muted, letter-spaced) and any `.projects` container spacing needed to sit cleanly between the intro and feed.

## Assets

Both PNGs currently live at the repo root:

- `FBI Logo.png` → `src/assets/projects/fbi.png`
- `Switchyard Logo.png` → `src/assets/projects/switchyard.png`

Move (not copy) both files. Use lowercase names with no spaces so they are easy to import. Astro's `<Image>` component will optimize and serve responsive variants automatically.

After the move, the original two PNGs at the repo root must be deleted.

## Visual rhythm and consistency

- The eyebrow is the only new typographic style introduced. All other patterns reuse existing primitives:
  - `border-top: 1px solid var(--border)` separators
  - `var(--text)`, `var(--muted)`, `var(--accent)` color tokens
  - `var(--space-*)` spacing tokens
- Card padding should mirror the post-feed cards' vertical rhythm so the two sections feel like a continuous list with a labeled top half.

## Out of scope

- Live GitHub stats (stars, last-commit, language pills). Not worth the build-time fetch for two values that don't change the user's decision.
- A dedicated `/projects/` page. Two projects don't need their own page yet.
- Light/dark variants of the icons. The PNGs already have their own internal contrast and look correct on both themes.
- Any change to the existing post feed, intro header, or other pages.

## Verification

1. Run `npm run dev` and load the homepage in a browser.
2. Confirm the Projects section appears between the intro and the post feed, with the "Projects" eyebrow above two cards.
3. Confirm both icons render at the right size, with rounded corners that preserve the app-icon look.
4. Hover each card; confirm the project name picks up `var(--accent)`.
5. Click each card; confirm it opens the correct GitHub repo in a new tab.
6. Toggle to dark mode; confirm the icons and text remain legible and the eyebrow remains appropriately muted.
7. Run `npm run build` to confirm the production build succeeds and that the moved icons are picked up correctly by Astro's image pipeline.
