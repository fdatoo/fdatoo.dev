# Homepage Projects Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Projects section to the homepage between the intro and the post feed, showcasing FBI and Switchyard with icon + tagline cards.

**Architecture:** Project data lives in a typed array in `src/lib/projects.ts`. A new `ProjectCard.astro` component renders a single horizontal row (icon left, name + tagline right). The homepage imports both and inserts a new `<section>` with a small "Projects" eyebrow above the existing post feed. PNG icons move from the repo root into `src/assets/projects/` so Astro's `<Image>` can optimize them.

**Tech Stack:** Astro 6, TypeScript, vitest. No new dependencies.

---

## File Structure

**New files:**
- `src/assets/projects/fbi.png` — moved from repo root `FBI Logo.png`
- `src/assets/projects/switchyard.png` — moved from repo root `Switchyard Logo.png`
- `src/lib/projects.ts` — typed `Project` interface and `projects` array (single source of truth for the section's content)
- `src/lib/projects.test.ts` — sanity test for the projects array
- `src/components/ProjectCard.astro` — single card component, takes one `Project` as a prop

**Modified files:**
- `src/pages/index.astro` — import projects + ProjectCard, render new section above the existing feed, add `.projects` and `.eyebrow` styles

**Deleted files:**
- `FBI Logo.png` (repo root)
- `Switchyard Logo.png` (repo root)

Each file has one responsibility: data lives in `projects.ts`, rendering lives in `ProjectCard.astro`, page composition lives in `index.astro`. This mirrors the existing split (`posts.ts` + `PostCard.astro` + `index.astro`).

---

### Task 1: Move icon assets into src/assets/projects/

**Files:**
- Move: `FBI Logo.png` → `src/assets/projects/fbi.png`
- Move: `Switchyard Logo.png` → `src/assets/projects/switchyard.png`

- [ ] **Step 1: Create the destination directory and move both icons**

```bash
mkdir -p src/assets/projects
git mv "FBI Logo.png" src/assets/projects/fbi.png
git mv "Switchyard Logo.png" src/assets/projects/switchyard.png
```

- [ ] **Step 2: Verify the files are at their new locations and removed from root**

```bash
ls src/assets/projects/
ls *.png 2>/dev/null || echo "no PNGs at root (expected)"
```

Expected output:
```
fbi.png
switchyard.png
no PNGs at root (expected)
```

- [ ] **Step 3: Commit**

```bash
git commit -m "Move project icons into src/assets/projects/"
```

---

### Task 2: Create the projects data module with a passing test

**Files:**
- Create: `src/lib/projects.ts`
- Create: `src/lib/projects.test.ts`

- [ ] **Step 1: Write the failing test**

Create `src/lib/projects.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { projects } from './projects';

describe('projects', () => {
  it('exports the two open-source projects', () => {
    expect(projects).toHaveLength(2);
    expect(projects.map((p) => p.name)).toEqual(['FBI', 'Switchyard']);
  });

  it('every project has a non-empty name, tagline, https href, and icon', () => {
    for (const project of projects) {
      expect(project.name.length).toBeGreaterThan(0);
      expect(project.tagline.length).toBeGreaterThan(0);
      expect(project.href).toMatch(/^https:\/\//);
      expect(project.icon).toBeDefined();
    }
  });
});
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `npm test -- src/lib/projects.test.ts`

Expected: FAIL with a module-not-found error for `./projects`.

- [ ] **Step 3: Create the projects module**

Create `src/lib/projects.ts`:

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
    tagline:
      'Run unattended Claude Code agents in ephemeral Docker containers, orchestrated from the browser.',
    href: 'https://github.com/fdatoo/fbi',
    icon: fbiIcon,
  },
  {
    name: 'Switchyard',
    tagline:
      'Self-hosted home automation built on an append-only event log, so every trigger is traceable.',
    href: 'https://github.com/fdatoo/switchyard',
    icon: switchyardIcon,
  },
];
```

- [ ] **Step 4: Run the test and confirm it passes**

Run: `npm test -- src/lib/projects.test.ts`

Expected: 2 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/lib/projects.ts src/lib/projects.test.ts
git commit -m "Add projects data module with FBI and Switchyard"
```

---

### Task 3: Create the ProjectCard component

**Files:**
- Create: `src/components/ProjectCard.astro`

This component renders one project as a horizontal row: icon on the left, name + tagline stacked on the right. Visual conventions (border-top separator, accent on hover) mirror `PostCard.astro` so the new section blends with the existing feed.

- [ ] **Step 1: Create the component**

Create `src/components/ProjectCard.astro`:

```astro
---
import { Image } from 'astro:assets';
import type { Project } from '../lib/projects';

interface Props {
  project: Project;
}

const { project } = Astro.props;
---

<a class="card" href={project.href} target="_blank" rel="noopener">
  <Image
    src={project.icon}
    alt=""
    width={64}
    height={64}
    densities={[1, 2, 3]}
    class="icon"
  />
  <div class="text">
    <h3 class="name">{project.name}</h3>
    <p class="tagline">{project.tagline}</p>
  </div>
</a>

<style>
  .card {
    display: flex;
    align-items: flex-start;
    gap: var(--space-4);
    padding: var(--space-4) 0;
    border-top: 1px solid var(--border);
    text-decoration: none;
    color: var(--text);
  }
  .icon {
    width: 64px;
    height: 64px;
    border-radius: 12px;
    flex-shrink: 0;
  }
  .text {
    min-width: 0;
  }
  .name {
    font-size: 1.0625rem;
    margin: 0 0 var(--space-1);
    transition: color 0.15s ease;
  }
  .card:hover .name {
    color: var(--accent);
  }
  .tagline {
    color: var(--muted);
    margin: 0;
    font-size: 0.9375rem;
    line-height: 1.5;
  }
</style>
```

- [ ] **Step 2: Run astro check to confirm types are valid**

Run: `npx astro check`

Expected: 0 errors. (Warnings about unrelated files are fine; new file should not introduce any.)

- [ ] **Step 3: Commit**

```bash
git add src/components/ProjectCard.astro
git commit -m "Add ProjectCard component"
```

---

### Task 4: Wire the section into the homepage

**Files:**
- Modify: `src/pages/index.astro`

Insert the new section between the existing `.intro` header and the `.feed` div. Add a small uppercase "Projects" eyebrow and styles for `.projects` spacing and the `.eyebrow` label.

- [ ] **Step 1: Update the frontmatter to import projects and ProjectCard**

In `src/pages/index.astro`, replace lines 1–12 (the entire frontmatter block) with:

```astro
---
import { Image } from 'astro:assets';
import { getCollection } from 'astro:content';
import BaseLayout from '../layouts/BaseLayout.astro';
import PostCard from '../components/PostCard.astro';
import ProjectCard from '../components/ProjectCard.astro';
import SocialLinks from '../components/SocialLinks.astro';
import { publishedPosts, sortByDateDesc } from '../lib/posts';
import { projects } from '../lib/projects';
import { SITE_TITLE, SITE_DESCRIPTION, SITE_BIO } from '../consts';
import profile from '../assets/profile.png';

const posts = sortByDateDesc(publishedPosts(await getCollection('blog')));
---
```

- [ ] **Step 2: Insert the projects section between the intro and the feed**

In `src/pages/index.astro`, replace the block from `</header>` through the opening of `<div class="feed">` (the original lines 23–24) with:

```astro
    </header>
    <section class="projects" aria-labelledby="projects-heading">
      <h2 id="projects-heading" class="eyebrow">Projects</h2>
      {projects.map((project) => <ProjectCard project={project} />)}
    </section>
    <div class="feed">
```

- [ ] **Step 3: Add the new styles inside the existing `<style>` block**

In `src/pages/index.astro`, append the following rules at the end of the `<style>` block, right before the closing `</style>`:

```css
  .projects {
    padding-bottom: var(--space-6);
  }
  .eyebrow {
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted);
    margin: 0 0 var(--space-2);
  }
```

- [ ] **Step 4: Run astro check**

Run: `npx astro check`

Expected: 0 errors.

- [ ] **Step 5: Run the production build to confirm asset pipeline picks up the moved icons**

Run: `npm run build`

Expected: build completes with no errors. Verify in the output that `src/assets/projects/fbi.png` and `src/assets/projects/switchyard.png` were processed (they appear in the build's image-optimization log).

- [ ] **Step 6: Commit**

```bash
git add src/pages/index.astro
git commit -m "Add Projects section to homepage above post feed"
```

---

### Task 5: Visual verification in the browser

**Files:** none (manual verification step).

This is the only check that catches visual regressions — the build passing only proves the code compiles, not that it looks right.

- [ ] **Step 1: Start the dev server**

Run: `npm run dev`

The dev server prints a local URL (typically `http://localhost:4321/`).

- [ ] **Step 2: Load the homepage and verify the layout**

Open the dev URL in a browser. Confirm:
- A small uppercase muted "PROJECTS" label sits between the intro and the post feed.
- Two cards appear below the label, in this order: FBI (dark icon), Switchyard (purple icon).
- Each icon has rounded corners (~12px) so the app-icon shape is preserved.
- Cards are full-width, with a 1px top border separating them from each other and from the eyebrow.

- [ ] **Step 3: Verify hover and link behavior**

- Hover over each card; the project name should shift to the accent color (blue in light mode, lighter blue in dark mode).
- Click each card; it should open the correct GitHub repo (`https://github.com/fdatoo/fbi` and `https://github.com/fdatoo/switchyard`) in a new tab.

- [ ] **Step 4: Toggle dark mode and re-check**

Use the theme toggle in the header. Confirm:
- Eyebrow text remains muted but legible.
- Icons remain visible (both PNGs have internal contrast and should not need theme variants).
- Hover state still highlights the project name with the dark-mode accent color.

- [ ] **Step 5: Stop the dev server**

Press `Ctrl+C` in the terminal running `npm run dev`.

- [ ] **Step 6: Final test sweep**

Run: `npm test`

Expected: all tests pass, including the new `src/lib/projects.test.ts`.

No commit — there are no file changes in this task.

---

## Done

After Task 5, the Projects section is live on the homepage, the data module is tested, and the icons are part of Astro's optimized asset pipeline. All commits are local; pushing is left to the user.
