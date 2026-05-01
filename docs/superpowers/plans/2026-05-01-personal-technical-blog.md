# Personal technical blog — implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the Astro blog starter at `/Users/fdatoo/Developer/fdatoo.dev` into Fynn Datoo's personal technical blog (fdatoo.dev), per the spec at `docs/superpowers/specs/2026-05-01-personal-technical-blog-design.md`.

**Architecture:** Static Astro 6 site with MDX. One unified blog content collection (essays + notes). Hand-rolled CSS with custom-property tokens for light/dark theming. OG images generated at build with `satori` + `@resvg/resvg-js`. Deploy to GitHub Pages on push to `main` via GitHub Actions. Custom domain via `public/CNAME`.

**Tech Stack:** Astro 6, MDX, TypeScript, Vitest (for `lib/posts.ts` only), satori + resvg-js (OG images), Inter + JetBrains Mono fonts (self-hosted via Astro's font system), Shiki (code highlighting, built into Astro).

---

## Verification approach

This is a static site with little runtime logic. Verification per task uses whichever of these fits:

- **`npm run astro check`** — TypeScript + Astro type checking
- **`npm run build`** — full build; catches schema, route, and import errors
- **`npm run dev`** + browser at `http://localhost:4321` — visual inspection of layouts, theme toggle, content rendering
- **`npm test`** (Vitest) — unit tests for `src/lib/posts.ts` only (the one place with real logic worth pinning down)

No E2E tests. No component tests. Visual correctness is verified by eye.

After every task, the plan ends with a commit step. Frequent commits.

---

## Task 1: Project foundation — site metadata, content schema, profile pic, font swap

**Files:**
- Modify: `src/consts.ts`
- Modify: `src/content.config.ts`
- Modify: `astro.config.mjs`
- Modify: `package.json` (deps only)
- Create: `src/assets/profile.png` (move from repo root)
- Create: `src/content/blog/hello.md` (one stub post)
- Delete: `src/content/blog/first-post.md`, `second-post.md`, `third-post.md`, `markdown-style-guide.md`, `using-mdx.mdx`
- Delete: `src/assets/blog-placeholder-1.jpg` through `blog-placeholder-5.jpg`, `blog-placeholder-about.jpg`
- Delete: `src/assets/fonts/atkinson-regular.woff`, `atkinson-bold.woff` (entire `src/assets/fonts/` directory will be removed)
- Delete: `profile-pic.png` (the source — moved to src/assets/)

**Background:**
- Astro 6's `fontProviders.google()` downloads fonts at build time and self-hosts them in the output. This satisfies the spec's "no third-party requests, no FOUT" intent. The spec literally says `local()` but `google()` self-hosts — it's the same outcome with less manual work. We'll use `google()` and document this choice in a comment in `astro.config.mjs`.
- The `type` field for posts is a discriminated union `"essay" | "note"`. Defaulting to "note" because that will be the more common type for a learning-in-public blog and reduces frontmatter friction.

- [ ] **Step 1: Move the profile picture into the assets directory**

```bash
mv /Users/fdatoo/Developer/fdatoo.dev/profile-pic.png /Users/fdatoo/Developer/fdatoo.dev/src/assets/profile.png
```

Verify with `ls src/assets/profile.png` — file should exist.

- [ ] **Step 2: Delete starter placeholder content**

```bash
rm src/content/blog/first-post.md \
   src/content/blog/second-post.md \
   src/content/blog/third-post.md \
   src/content/blog/markdown-style-guide.md \
   src/content/blog/using-mdx.mdx \
   src/assets/blog-placeholder-1.jpg \
   src/assets/blog-placeholder-2.jpg \
   src/assets/blog-placeholder-3.jpg \
   src/assets/blog-placeholder-4.jpg \
   src/assets/blog-placeholder-5.jpg \
   src/assets/blog-placeholder-about.jpg \
   src/assets/fonts/atkinson-regular.woff \
   src/assets/fonts/atkinson-bold.woff
rmdir src/assets/fonts
```

- [ ] **Step 3: Update `src/consts.ts` with site metadata**

Replace the entire file with:

```ts
// Place any global data in this file.
// You can import this data from anywhere in your site by using the `import` keyword.

export const SITE_TITLE = 'Fynn Datoo';
export const SITE_DESCRIPTION = 'Notes and essays on software, systems, and the things I am learning.';
export const SITE_BIO = 'Software engineer. Writing about what I build and what I am learning.';
export const SITE_URL = 'https://fdatoo.dev';
export const GITHUB_URL = 'https://github.com/fdatoo';
export const EMAIL = 'fdatoo7@gmail.com';
```

(Bio and email are placeholders the user can edit later. The structure and exports are what matter for the rest of the plan.)

- [ ] **Step 4: Update `src/content.config.ts` with the new post schema**

Replace the entire file with:

```ts
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      type: z.enum(['essay', 'note']).default('note'),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
      heroImage: z.optional(image()),
    }),
});

export const collections = { blog };
```

- [ ] **Step 5: Update `astro.config.mjs` — site URL, drop Atkinson, add Inter + JetBrains Mono via google provider**

Replace the entire file with:

```js
// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://fdatoo.dev',
  integrations: [mdx(), sitemap()],
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      wrap: true,
    },
  },
  // We use fontProviders.google() rather than local() because Astro 6 downloads
  // these fonts at build time and self-hosts them in the output. End result is
  // the same as local: no runtime third-party requests, no FOUT.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Inter',
      cssVariable: '--font-sans',
      fallbacks: ['system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      weights: ['400', '500', '600', '700'],
      styles: ['normal'],
    },
    {
      provider: fontProviders.google(),
      name: 'JetBrains Mono',
      cssVariable: '--font-mono',
      fallbacks: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      weights: ['400', '500', '700'],
      styles: ['normal'],
    },
  ],
});
```

- [ ] **Step 6: Create the stub post `src/content/blog/hello.md`**

```markdown
---
title: 'Hello'
description: 'A brief note about what this place is.'
pubDate: '2026-05-01'
type: 'note'
tags: ['meta']
---

This is the start of a personal technical blog. Posts will fall into one of two flavors: short notes capturing what I'm working on or learning, and longer essays when I have something I've thought hard about.

Either way, you can subscribe via [RSS](/rss.xml).
```

- [ ] **Step 7: Run type and build verification**

```bash
npm run astro check
```

Expected: zero errors. The schema may complain about old posts being missing — they shouldn't be, since they were deleted. If errors mention `BaseHead.astro` importing `blog-placeholder-1.jpg`, that's fine for now; it's addressed in Task 5.

```bash
npm run build
```

Expected: build may fail with import error for `FallbackImage from '../assets/blog-placeholder-1.jpg'` in `src/components/BaseHead.astro`. That's expected — Task 5 rewrites BaseHead. Move on if that's the only error. Any other error must be fixed before commit.

If you want to unblock the build now, temporarily replace the `FallbackImage` import in `BaseHead.astro` with `import FallbackImage from '../assets/profile.png';`. Task 5 throws the file out anyway. Do not commit that as a separate change — fold it into this task's commit.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "Set site metadata, content schema, fonts; remove placeholders"
```

---

## Task 2: Visual system — global.css with tokens, light/dark, prose base

**Files:**
- Replace: `src/styles/global.css`

**Background:**
- The starter `global.css` uses `var(--font-atkinson)` and the bear-blog color tokens — both replaced wholesale.
- Custom properties live on `:root` (light theme defaults) and `[data-theme="dark"]` (dark overrides). Theme attribute is set on `<html>`. The toggle script that flips it is in Task 3.
- `.prose` is just a class name on a wrapper element (used by Task 5's Prose component). The actual typographic styles are scoped within selectors like `.prose h1`, `.prose p`, `.prose pre`, etc. This way prose styles only apply where intended.

- [ ] **Step 1: Replace `src/styles/global.css` entirely**

```css
/* ---------- tokens ---------- */
:root {
  --bg: #ffffff;
  --surface: #fafafa;
  --text: #0f172a;
  --muted: #64748b;
  --accent: #2563eb;
  --accent-soft: #dbeafe;
  --border: #e2e8f0;

  --max-width: 720px;
  --max-width-prose: 680px;

  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;
  --space-16: 4rem;
}

[data-theme='dark'] {
  --bg: #0b0f17;
  --surface: #0f172a;
  --text: #e2e8f0;
  --muted: #94a3b8;
  --accent: #60a5fa;
  --accent-soft: #1e3a8a;
  --border: #1e293b;
}

/* ---------- reset ---------- */
*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  padding: 0;
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-sans);
  font-size: 17px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

img {
  max-width: 100%;
  height: auto;
}

a {
  color: var(--accent);
  text-decoration-thickness: 1px;
  text-underline-offset: 2px;
}

a:hover {
  text-decoration-thickness: 2px;
}

button {
  font: inherit;
  color: inherit;
  background: none;
  border: 0;
  cursor: pointer;
}

/* ---------- layout helpers ---------- */
.container {
  width: 100%;
  max-width: var(--max-width);
  margin: 0 auto;
  padding: 0 var(--space-6);
}

.container-prose {
  max-width: var(--max-width-prose);
}

/* ---------- typography ---------- */
h1, h2, h3, h4, h5, h6 {
  margin: 0 0 var(--space-3);
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text);
}

h1 { font-size: 2.25rem; letter-spacing: -0.025em; }
h2 { font-size: 1.625rem; }
h3 { font-size: 1.25rem; }
h4 { font-size: 1.0625rem; }

p {
  margin: 0 0 var(--space-4);
}

/* ---------- prose (rendered MDX content) ---------- */
.prose {
  font-size: 17px;
  line-height: 1.7;
  color: var(--text);
}

.prose > * + * {
  margin-top: var(--space-4);
}

.prose > h1 + *,
.prose > h2 + *,
.prose > h3 + *,
.prose > h4 + * {
  margin-top: var(--space-3);
}

.prose h1 { font-size: 2rem; margin-top: var(--space-12); }
.prose h2 { font-size: 1.5rem; margin-top: var(--space-12); }
.prose h3 { font-size: 1.2rem; margin-top: var(--space-8); }
.prose h4 { font-size: 1.05rem; margin-top: var(--space-6); }

.prose ul,
.prose ol {
  padding-left: 1.5rem;
}

.prose li + li {
  margin-top: var(--space-2);
}

.prose blockquote {
  border-left: 3px solid var(--accent);
  margin: var(--space-6) 0;
  padding-left: var(--space-4);
  color: var(--muted);
  font-style: italic;
}

.prose code {
  font-family: var(--font-mono);
  font-size: 0.9em;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 0.1em 0.35em;
}

.prose pre {
  font-family: var(--font-mono);
  font-size: 0.9rem;
  line-height: 1.6;
  padding: var(--space-4);
  border-radius: 6px;
  border: 1px solid var(--border);
  overflow-x: auto;
}

.prose pre > code {
  background: transparent;
  border: 0;
  padding: 0;
}

.prose hr {
  border: 0;
  border-top: 1px solid var(--border);
  margin: var(--space-8) 0;
}

.prose img {
  border-radius: 6px;
  border: 1px solid var(--border);
}

.prose table {
  width: 100%;
  border-collapse: collapse;
}

.prose th,
.prose td {
  text-align: left;
  padding: var(--space-2) var(--space-3);
  border-bottom: 1px solid var(--border);
}

.prose th {
  font-weight: 600;
}

/* ---------- shiki theme switching ---------- */
[data-theme='dark'] .astro-code,
[data-theme='dark'] .astro-code span {
  color: var(--shiki-dark) !important;
  background-color: var(--shiki-dark-bg) !important;
  font-style: var(--shiki-dark-font-style) !important;
  font-weight: var(--shiki-dark-font-weight) !important;
  text-decoration: var(--shiki-dark-text-decoration) !important;
}

/* ---------- accessibility ---------- */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
  border-radius: 2px;
}

/* ---------- responsive ---------- */
@media (max-width: 640px) {
  body { font-size: 16px; }
  .container { padding: 0 var(--space-4); }
  h1 { font-size: 1.875rem; }
  .prose h1 { font-size: 1.625rem; }
  .prose h2 { font-size: 1.3rem; }
}
```

- [ ] **Step 2: Verify `astro check` is still clean**

```bash
npm run astro check
```

Expected: zero new errors (existing BaseHead error from Task 1 may still be present and is fine).

- [ ] **Step 3: Commit**

```bash
git add src/styles/global.css
git commit -m "Replace global styles with tokenized light/dark system"
```

---

## Task 3: BaseLayout + theme toggle

**Files:**
- Create: `src/layouts/BaseLayout.astro`
- Create: `src/components/ThemeToggle.astro`

**Background:**
- Pre-paint script: a tiny inline `<script is:inline>` runs in `<head>` before any CSS-styled paint, reads the user's saved theme from `localStorage` (or system pref as fallback), and sets `data-theme` on `<html>`. This avoids a flash of unthemed content.
- The toggle component is a button that cycles `light → dark → system`. The "system" state means: don't write to localStorage; let the system preference + the pre-paint script's media query handle it.
- `BaseLayout` is the wrapping shell every page uses. It exposes a `<slot />` for page content and named slots aren't needed in v1 (header and footer are inlined into the layout).

- [ ] **Step 1: Create `src/components/ThemeToggle.astro`**

```astro
---
// Cycles light → dark → system. Persists explicit choices to localStorage.
// "system" clears the storage key so the pre-paint script falls back to the
// media query.
---

<button
  type="button"
  id="theme-toggle"
  aria-label="Toggle color theme"
  title="Toggle color theme"
>
  <svg class="icon-light" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <circle cx="12" cy="12" r="4" fill="currentColor" />
    <g stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <line x1="12" y1="2" x2="12" y2="5" />
      <line x1="12" y1="19" x2="12" y2="22" />
      <line x1="2" y1="12" x2="5" y2="12" />
      <line x1="19" y1="12" x2="22" y2="12" />
      <line x1="4.5" y1="4.5" x2="6.5" y2="6.5" />
      <line x1="17.5" y1="17.5" x2="19.5" y2="19.5" />
      <line x1="4.5" y1="19.5" x2="6.5" y2="17.5" />
      <line x1="17.5" y1="6.5" x2="19.5" y2="4.5" />
    </g>
  </svg>
  <svg class="icon-dark" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path
      d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
      fill="currentColor"
    />
  </svg>
</button>

<script is:inline>
  (() => {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    const apply = (theme) => {
      const resolved =
        theme === 'system'
          ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
          : theme;
      document.documentElement.setAttribute('data-theme', resolved);
    };
    const cycle = () => {
      const stored = localStorage.getItem('theme');
      // light → dark → system
      let next;
      if (stored === 'light') next = 'dark';
      else if (stored === 'dark') next = 'system';
      else next = 'light';
      if (next === 'system') localStorage.removeItem('theme');
      else localStorage.setItem('theme', next);
      apply(next);
    };
    btn.addEventListener('click', cycle);
    // Re-apply on system pref change when user is in system mode
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (!localStorage.getItem('theme')) apply('system');
    });
  })();
</script>

<style>
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 6px;
    color: var(--muted);
    transition: color 0.15s ease, background 0.15s ease;
  }
  button:hover {
    color: var(--text);
    background: var(--surface);
  }
  .icon-light { display: none; }
  .icon-dark { display: inline; }
  :global([data-theme='dark']) .icon-light { display: inline; }
  :global([data-theme='dark']) .icon-dark { display: none; }
</style>
```

- [ ] **Step 2: Create `src/layouts/BaseLayout.astro`**

```astro
---
import BaseHead from '../components/BaseHead.astro';
import Header from '../components/Header.astro';
import Footer from '../components/Footer.astro';

interface Props {
  title: string;
  description: string;
  ogImage?: string;
}

const { title, description, ogImage } = Astro.props;
---

<!doctype html>
<html lang="en">
  <head>
    <BaseHead title={title} description={description} ogImage={ogImage} />
    <script is:inline>
      // Set theme before paint to avoid flash of unthemed content.
      (() => {
        const stored = localStorage.getItem('theme');
        const theme =
          stored === 'light' || stored === 'dark'
            ? stored
            : window.matchMedia('(prefers-color-scheme: dark)').matches
              ? 'dark'
              : 'light';
        document.documentElement.setAttribute('data-theme', theme);
      })();
    </script>
  </head>
  <body>
    <Header />
    <main>
      <slot />
    </main>
    <Footer />
  </body>
</html>

<style>
  main {
    min-height: 60vh;
    padding: var(--space-8) 0;
  }
</style>
```

- [ ] **Step 3: Verify the dev server runs**

```bash
npm run dev
```

It will likely warn or fail because BaseHead still references `blog-placeholder-1.jpg` and the new prop `ogImage`. That's fixed in Task 5. Skip verification here — kill the server with Ctrl+C.

- [ ] **Step 4: Commit**

```bash
git add src/layouts/BaseLayout.astro src/components/ThemeToggle.astro
git commit -m "Add BaseLayout and theme toggle with pre-paint hydration"
```

---

## Task 4: Header, Footer, SocialLinks

**Files:**
- Replace: `src/components/Header.astro`
- Replace: `src/components/Footer.astro`
- Create: `src/components/SocialLinks.astro`
- Modify: `src/components/HeaderLink.astro` (re-style for new tokens)

**Background:**
- The starter Header uses a "your-name-here" placeholder, social SVGs to Astro accounts, and bear-blog colors. We replace it with a clean nav using `SITE_TITLE`, three internal links, the theme toggle, and our `SocialLinks`.
- `SocialLinks` only renders GitHub + email in v1. The component exists so adding more later is one file edit.
- Footer simplifies similarly. No social SVGs in the footer — it duplicates the header.

- [ ] **Step 1: Create `src/components/SocialLinks.astro`**

```astro
---
import { GITHUB_URL, EMAIL } from '../consts';
---

<div class="social-links">
  <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
    <svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true">
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z"
      ></path>
    </svg>
  </a>
  <a href={`mailto:${EMAIL}`} aria-label="Email">
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M3 7.5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9z M3 7.5l9 6.5 9-6.5"
      ></path>
    </svg>
  </a>
</div>

<style>
  .social-links {
    display: inline-flex;
    align-items: center;
    gap: var(--space-3);
  }
  .social-links a {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 6px;
    color: var(--muted);
    text-decoration: none;
    transition: color 0.15s ease, background 0.15s ease;
  }
  .social-links a:hover {
    color: var(--text);
    background: var(--surface);
  }
</style>
```

- [ ] **Step 2: Replace `src/components/HeaderLink.astro`**

(The existing one references the bear-blog accent color. Re-style for new tokens.)

```astro
---
import type { HTMLAttributes } from 'astro/types';

type Props = HTMLAttributes<'a'>;

const { href, class: className, ...props } = Astro.props;
const pathname = Astro.url.pathname;
const subpath = pathname.match(/[^\/]+/g);
const isActive = href === pathname || href === '/' + (subpath?.[0] || '');
---

<a href={href} class:list={[className, { active: isActive }]} {...props}>
  <slot />
</a>

<style>
  a {
    display: inline-block;
    color: var(--muted);
    text-decoration: none;
    padding: var(--space-2) var(--space-3);
    border-radius: 4px;
    transition: color 0.15s ease;
  }
  a:hover {
    color: var(--text);
  }
  a.active {
    color: var(--text);
    font-weight: 500;
  }
</style>
```

- [ ] **Step 3: Replace `src/components/Header.astro`**

```astro
---
import { SITE_TITLE } from '../consts';
import HeaderLink from './HeaderLink.astro';
import SocialLinks from './SocialLinks.astro';
import ThemeToggle from './ThemeToggle.astro';
---

<header>
  <div class="container header-inner">
    <a href="/" class="brand">{SITE_TITLE}</a>
    <nav>
      <HeaderLink href="/blog">Blog</HeaderLink>
      <HeaderLink href="/tags">Tags</HeaderLink>
      <HeaderLink href="/about">About</HeaderLink>
    </nav>
    <div class="actions">
      <SocialLinks />
      <ThemeToggle />
    </div>
  </div>
</header>

<style>
  header {
    border-bottom: 1px solid var(--border);
    background: var(--bg);
  }
  .header-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    padding: var(--space-4) var(--space-6);
  }
  .brand {
    color: var(--text);
    font-weight: 600;
    text-decoration: none;
    letter-spacing: -0.01em;
  }
  nav {
    display: flex;
    align-items: center;
    gap: var(--space-1);
  }
  .actions {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }
  @media (max-width: 640px) {
    nav {
      display: none;
    }
  }
</style>
```

- [ ] **Step 4: Replace `src/components/Footer.astro`**

```astro
---
import { SITE_TITLE } from '../consts';

const year = new Date().getFullYear();
---

<footer>
  <div class="container footer-inner">
    <span>&copy; {year} {SITE_TITLE}</span>
    <a href="/rss.xml">RSS</a>
  </div>
</footer>

<style>
  footer {
    border-top: 1px solid var(--border);
    color: var(--muted);
    font-size: 0.875rem;
  }
  .footer-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-6) var(--space-6);
  }
  footer a {
    color: var(--muted);
    text-decoration: none;
  }
  footer a:hover {
    color: var(--text);
  }
</style>
```

- [ ] **Step 5: Commit**

```bash
git add src/components/Header.astro src/components/Footer.astro src/components/HeaderLink.astro src/components/SocialLinks.astro
git commit -m "Rebuild header, footer, and social links for new design"
```

---

## Task 5: Rewrite BaseHead, migrate BlogPost layout

**Files:**
- Replace: `src/components/BaseHead.astro`
- Replace: `src/layouts/BlogPost.astro`
- Create: `src/components/Prose.astro` (thin wrapper, mostly for semantic clarity)

**Background:**
- BaseHead loses the `image?: ImageMetadata` prop and the `FallbackImage` import (the broken one Task 1 left in place). It accepts an `ogImage?: string` URL instead. The OG image will be a build-generated PNG at `/og/<slug>.png` — Task 10 wires up the source. For now, BaseHead falls back to a single `og-default.png` at `/og-default.png` (which doesn't exist yet — Task 10 creates it).
- Old `BlogPost.astro` was a full HTML document. The new one extends `BaseLayout` (the slot-based wrapper) and only handles post-specific chrome.
- `Prose.astro` is just `<div class="prose container container-prose"><slot/></div>`. It exists as a single import surface so post chrome can change without page-level duplication.

- [ ] **Step 1: Replace `src/components/BaseHead.astro`**

```astro
---
import { SITE_TITLE, SITE_URL } from '../consts';

interface Props {
  title: string;
  description: string;
  ogImage?: string;
}

const { title, description, ogImage } = Astro.props;
const canonicalURL = new URL(Astro.url.pathname, Astro.site);
const ogImageURL = new URL(ogImage ?? '/og-default.png', Astro.site).toString();
---

<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta name="generator" content={Astro.generator} />

<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="icon" href="/favicon.ico" />
<link rel="sitemap" href="/sitemap-index.xml" />
<link rel="alternate" type="application/rss+xml" title={SITE_TITLE} href={new URL('/rss.xml', Astro.site)} />
<link rel="canonical" href={canonicalURL} />

<title>{title}</title>
<meta name="title" content={title} />
<meta name="description" content={description} />

<meta property="og:type" content="website" />
<meta property="og:url" content={canonicalURL} />
<meta property="og:site_name" content={SITE_TITLE} />
<meta property="og:title" content={title} />
<meta property="og:description" content={description} />
<meta property="og:image" content={ogImageURL} />

<meta property="twitter:card" content="summary_large_image" />
<meta property="twitter:url" content={canonicalURL} />
<meta property="twitter:title" content={title} />
<meta property="twitter:description" content={description} />
<meta property="twitter:image" content={ogImageURL} />

<meta name="theme-color" content="#0b0f17" media="(prefers-color-scheme: dark)" />
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
```

- [ ] **Step 2: Create `src/components/Prose.astro`**

```astro
---
// Wrapper element for rendered MDX/Markdown content. Class names live in
// global.css under .prose / .container-prose.
---

<div class="prose container container-prose">
  <slot />
</div>
```

- [ ] **Step 3: Replace `src/layouts/BlogPost.astro`**

```astro
---
import { Image } from 'astro:assets';
import type { CollectionEntry } from 'astro:content';
import BaseLayout from './BaseLayout.astro';
import FormattedDate from '../components/FormattedDate.astro';
import Prose from '../components/Prose.astro';
import Tag from '../components/Tag.astro';

type Props = CollectionEntry<'blog'>['data'] & { slug: string };

const { title, description, pubDate, updatedDate, type, tags, heroImage, slug } = Astro.props;
const ogImage = `/og/${slug}.png`;
---

<BaseLayout title={title} description={description} ogImage={ogImage}>
  <article class="post">
    <header class="post-header container container-prose">
      <div class="meta">
        <span class={`type-pill type-pill-${type}`}>{type === 'essay' ? 'Essay' : 'Note'}</span>
        <span class="dot">·</span>
        <FormattedDate date={pubDate} />
        {
          updatedDate && (
            <>
              <span class="dot">·</span>
              <span class="updated">Updated <FormattedDate date={updatedDate} /></span>
            </>
          )
        }
      </div>
      <h1>{title}</h1>
      {description && <p class="description">{description}</p>}
      {
        tags.length > 0 && (
          <div class="tags">
            {tags.map((t) => <Tag name={t} />)}
          </div>
        )
      }
    </header>
    {
      heroImage && (
        <div class="hero container">
          <Image src={heroImage} alt="" widths={[480, 800, 1200]} sizes="(max-width: 800px) 100vw, 720px" />
        </div>
      )
    }
    <Prose>
      <slot />
    </Prose>
  </article>
</BaseLayout>

<style>
  .post-header {
    padding-top: var(--space-8);
    padding-bottom: var(--space-6);
  }
  .meta {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    color: var(--muted);
    font-size: 0.875rem;
    margin-bottom: var(--space-4);
  }
  .dot {
    color: var(--border);
  }
  .updated {
    font-style: italic;
  }
  .type-pill {
    display: inline-block;
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    padding: 2px 8px;
    border-radius: 3px;
    background: var(--accent-soft);
    color: var(--accent);
  }
  .type-pill-note {
    background: var(--surface);
    color: var(--muted);
  }
  h1 {
    font-size: 2.25rem;
    line-height: 1.15;
    letter-spacing: -0.025em;
    margin: 0 0 var(--space-3);
  }
  .description {
    font-size: 1.125rem;
    color: var(--muted);
    margin: 0 0 var(--space-4);
  }
  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
  .hero {
    margin: var(--space-6) auto var(--space-8);
  }
  .hero img {
    width: 100%;
    height: auto;
    border-radius: 8px;
    border: 1px solid var(--border);
  }
  @media (max-width: 640px) {
    h1 { font-size: 1.875rem; }
    .description { font-size: 1rem; }
  }
</style>
```

Note: this file imports `Tag.astro` which doesn't exist yet — Task 7 creates it. To make this task verifiable on its own, also create a placeholder Tag component now (Task 7 fully implements it, including the link-to-tag page logic):

```bash
# placeholder; Task 7 replaces this file
cat > src/components/Tag.astro <<'EOF'
---
interface Props { name: string }
const { name } = Astro.props;
---
<span class="tag">#{name}</span>
<style>
  .tag {
    display: inline-block;
    font-size: 0.8125rem;
    color: var(--muted);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 999px;
    padding: 1px 8px;
  }
</style>
EOF
```

- [ ] **Step 4: Update `src/pages/blog/[...slug].astro` to pass slug to layout**

Replace contents:

```astro
---
import { type CollectionEntry, getCollection, render } from 'astro:content';
import BlogPost from '../../layouts/BlogPost.astro';

export async function getStaticPaths() {
  const posts = await getCollection('blog');
  return posts.map((post) => ({
    params: { slug: post.id },
    props: post,
  }));
}
type Props = CollectionEntry<'blog'>;

const post = Astro.props;
const { Content } = await render(post);
---

<BlogPost {...post.data} slug={post.id}>
  <Content />
</BlogPost>
```

- [ ] **Step 5: Verify build**

```bash
npm run build
```

Expected: build completes. Some pages (homepage, blog index) still use the old layout pattern from the starter and may render but look broken. That's addressed in Task 8.

```bash
npm run astro check
```

Expected: zero errors.

- [ ] **Step 6: Visual check — start dev server, view the stub post**

```bash
npm run dev
```

Open `http://localhost:4321/blog/hello/` in a browser.

Expected:
- Page renders with the new tokenized design (Inter font, blue accent, light theme by default)
- Theme toggle in the header switches light/dark — page recolors immediately, no flash
- A "Note" pill appears in the post header
- The "#meta" tag pill appears below the description
- Header has Blog, Tags, About links (Tags link is broken until Task 7 — that's fine)

Kill the dev server when done.

- [ ] **Step 7: Commit**

```bash
git add src/components/BaseHead.astro src/components/Prose.astro src/components/Tag.astro src/layouts/BlogPost.astro src/pages/blog/[...slug].astro
git commit -m "Migrate BlogPost layout to BaseLayout, add Prose and placeholder Tag"
```

---

## Task 6: Posts utility library with unit tests

**Files:**
- Create: `src/lib/posts.ts`
- Create: `src/lib/posts.test.ts`
- Modify: `package.json` (add Vitest)
- Create: `vitest.config.ts`

**Background:**
- The blog has logic worth pinning down: filtering drafts, sorting by date desc, deduplicating tags, grouping posts by tag. A few unit tests on this logic catch silent regressions cheaply.
- Vitest, not Jest, because Astro and Vitest both use Vite — same module resolution, no separate compile step.
- Test fixtures use a small inline array of post-shaped objects rather than reading the real collection. Tests stay deterministic.

- [ ] **Step 1: Add Vitest as a devDependency**

```bash
npm install --save-dev vitest@^2
```

- [ ] **Step 2: Create `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
```

- [ ] **Step 3: Add test script to `package.json`**

In the `scripts` block, add:

```json
"test": "vitest run",
"test:watch": "vitest"
```

The `scripts` block becomes:

```json
"scripts": {
  "dev": "astro dev",
  "build": "astro build",
  "preview": "astro preview",
  "astro": "astro",
  "test": "vitest run",
  "test:watch": "vitest"
}
```

- [ ] **Step 4: Write the failing tests in `src/lib/posts.test.ts`**

```ts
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
```

- [ ] **Step 5: Run tests to confirm they fail**

```bash
npm test
```

Expected: tests fail because `src/lib/posts.ts` doesn't exist yet.

- [ ] **Step 6: Implement `src/lib/posts.ts`**

```ts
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
```

- [ ] **Step 7: Run tests to confirm they pass**

```bash
npm test
```

Expected: all tests pass.

- [ ] **Step 8: Verify type checking**

```bash
npm run astro check
```

Expected: zero errors.

- [ ] **Step 9: Commit**

```bash
git add src/lib/posts.ts src/lib/posts.test.ts vitest.config.ts package.json package-lock.json
git commit -m "Add posts utility library with filter/sort/tag helpers"
```

---

## Task 7: Tag pill component + tag pages

**Files:**
- Replace: `src/components/Tag.astro` (Task 5 left a placeholder)
- Create: `src/pages/tags/index.astro`
- Create: `src/pages/tags/[tag].astro`

**Background:**
- Tag slug = the tag string itself (lowercase, no spaces). This means tags like `rust` and `systems` work as-is. If a future tag has spaces (`vector dbs`), Astro will URL-encode it — fine for v1, refactor if it gets ugly.
- `/tags/[tag].astro` uses `getStaticPaths` to pre-render one page per unique tag.

- [ ] **Step 1: Replace `src/components/Tag.astro`**

```astro
---
interface Props {
  name: string;
  count?: number;
}

const { name, count } = Astro.props;
---

<a class="tag" href={`/tags/${name}/`}>
  <span>#{name}</span>
  {count !== undefined && <span class="count">{count}</span>}
</a>

<style>
  .tag {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    font-size: 0.8125rem;
    color: var(--muted);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 999px;
    padding: 2px 10px;
    text-decoration: none;
    transition: color 0.15s ease, border-color 0.15s ease;
  }
  .tag:hover {
    color: var(--text);
    border-color: var(--muted);
  }
  .count {
    color: var(--muted);
    font-variant-numeric: tabular-nums;
  }
</style>
```

- [ ] **Step 2: Create `src/pages/tags/index.astro`**

```astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';
import Tag from '../../components/Tag.astro';
import { collectTags } from '../../lib/posts';
import { SITE_TITLE } from '../../consts';

const posts = await getCollection('blog');
const tags = collectTags(posts);

const title = `Tags · ${SITE_TITLE}`;
const description = 'All topics on this blog.';
---

<BaseLayout title={title} description={description}>
  <section class="container container-prose">
    <h1>Tags</h1>
    <p class="lede">Topics, sorted alphabetically.</p>
    {
      tags.length === 0 ? (
        <p class="empty">No tags yet.</p>
      ) : (
        <div class="tag-list">
          {tags.map((t) => <Tag name={t.name} count={t.count} />)}
        </div>
      )
    }
  </section>
</BaseLayout>

<style>
  .lede {
    color: var(--muted);
    margin-bottom: var(--space-8);
  }
  .tag-list {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
  .empty {
    color: var(--muted);
  }
</style>
```

- [ ] **Step 3: Create `src/pages/tags/[tag].astro`**

```astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';
import FormattedDate from '../../components/FormattedDate.astro';
import { collectTags, postsByTag } from '../../lib/posts';
import { SITE_TITLE } from '../../consts';

export async function getStaticPaths() {
  const posts = await getCollection('blog');
  const tags = collectTags(posts);
  return tags.map((t) => ({
    params: { tag: t.name },
    props: { tag: t.name, posts: postsByTag(posts, t.name) },
  }));
}

const { tag, posts } = Astro.props;
const title = `#${tag} · ${SITE_TITLE}`;
const description = `Posts tagged ${tag}.`;
---

<BaseLayout title={title} description={description}>
  <section class="container container-prose">
    <p class="back"><a href="/tags">← All tags</a></p>
    <h1>#{tag}</h1>
    <ul class="post-list">
      {
        posts.map((post) => (
          <li>
            <a href={`/blog/${post.id}/`}>
              <span class="title">{post.data.title}</span>
              <span class="date">
                <FormattedDate date={post.data.pubDate} />
              </span>
            </a>
          </li>
        ))
      }
    </ul>
  </section>
</BaseLayout>

<style>
  .back {
    margin-bottom: var(--space-6);
    font-size: 0.875rem;
  }
  .back a {
    color: var(--muted);
    text-decoration: none;
  }
  .back a:hover {
    color: var(--text);
  }
  h1 {
    margin-bottom: var(--space-8);
  }
  .post-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .post-list li {
    border-top: 1px solid var(--border);
  }
  .post-list li:last-child {
    border-bottom: 1px solid var(--border);
  }
  .post-list a {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--space-4);
    padding: var(--space-3) 0;
    text-decoration: none;
  }
  .title {
    color: var(--text);
  }
  .post-list a:hover .title {
    color: var(--accent);
  }
  .date {
    color: var(--muted);
    font-size: 0.875rem;
    flex-shrink: 0;
  }
</style>
```

- [ ] **Step 4: Verify build and visit tag pages**

```bash
npm run build
```

Expected: build succeeds and produces `dist/tags/index.html` and `dist/tags/meta/index.html` (the stub post tagged `meta`).

```bash
npm run dev
```

Visit:
- `http://localhost:4321/tags/` → shows `#meta` pill with count "1"
- `http://localhost:4321/tags/meta/` → shows the "Hello" post linked

Kill dev server when done.

- [ ] **Step 5: Commit**

```bash
git add src/components/Tag.astro src/pages/tags/index.astro src/pages/tags/\[tag\].astro
git commit -m "Add tag pill, tag index, and per-tag pages"
```

---

## Task 8: PostCard + homepage + /blog index

**Files:**
- Create: `src/components/PostCard.astro`
- Replace: `src/pages/index.astro`
- Replace: `src/pages/blog/index.astro`

**Background:**
- `PostCard` has two visual variants: `essay` (full card with description, hero if present) and `note` (compact: title + date on one line, no description, smaller).
- Homepage = personal sliver (avatar + bio + social links) + post feed.
- `/blog` = post feed only, no personal sliver, for direct linking and RSS-driven traffic.

- [ ] **Step 1: Create `src/components/PostCard.astro`**

```astro
---
import { Image } from 'astro:assets';
import type { CollectionEntry } from 'astro:content';
import FormattedDate from './FormattedDate.astro';

interface Props {
  post: CollectionEntry<'blog'>;
}

const { post } = Astro.props;
const { title, description, pubDate, type, heroImage } = post.data;
const href = `/blog/${post.id}/`;
const isNote = type === 'note';
---

{
  isNote ? (
    <a class="card card-note" href={href}>
      <span class="title">{title}</span>
      <span class="date"><FormattedDate date={pubDate} /></span>
    </a>
  ) : (
    <a class="card card-essay" href={href}>
      {heroImage && (
        <div class="hero">
          <Image src={heroImage} alt="" widths={[480, 800]} sizes="(max-width: 800px) 100vw, 720px" />
        </div>
      )}
      <div class="meta">
        <span class="type-pill">Essay</span>
        <span class="dot">·</span>
        <FormattedDate date={pubDate} />
      </div>
      <h2>{title}</h2>
      {description && <p class="description">{description}</p>}
    </a>
  )
}

<style>
  .card {
    display: block;
    text-decoration: none;
    color: var(--text);
  }
  /* note variant */
  .card-note {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-4);
    padding: var(--space-3) 0;
    border-top: 1px solid var(--border);
  }
  .card-note:hover .title {
    color: var(--accent);
  }
  .card-note .date {
    color: var(--muted);
    font-size: 0.875rem;
    flex-shrink: 0;
  }
  /* essay variant */
  .card-essay {
    padding: var(--space-6) 0;
    border-top: 1px solid var(--border);
  }
  .card-essay .hero {
    margin-bottom: var(--space-3);
  }
  .card-essay .hero img {
    width: 100%;
    border-radius: 6px;
    border: 1px solid var(--border);
  }
  .card-essay .meta {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    color: var(--muted);
    font-size: 0.8125rem;
    margin-bottom: var(--space-2);
  }
  .card-essay .dot { color: var(--border); }
  .card-essay .type-pill {
    display: inline-block;
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    padding: 2px 8px;
    border-radius: 3px;
    background: var(--accent-soft);
    color: var(--accent);
  }
  .card-essay h2 {
    font-size: 1.375rem;
    margin: 0 0 var(--space-2);
    transition: color 0.15s ease;
  }
  .card-essay:hover h2 {
    color: var(--accent);
  }
  .card-essay .description {
    color: var(--muted);
    margin: 0;
  }
</style>
```

- [ ] **Step 2: Replace `src/pages/index.astro`**

```astro
---
import { Image } from 'astro:assets';
import { getCollection } from 'astro:content';
import BaseLayout from '../layouts/BaseLayout.astro';
import PostCard from '../components/PostCard.astro';
import SocialLinks from '../components/SocialLinks.astro';
import { publishedPosts, sortByDateDesc } from '../lib/posts';
import { SITE_TITLE, SITE_DESCRIPTION, SITE_BIO } from '../consts';
import profile from '../assets/profile.png';

const posts = sortByDateDesc(publishedPosts(await getCollection('blog')));
---

<BaseLayout title={SITE_TITLE} description={SITE_DESCRIPTION}>
  <section class="container container-prose">
    <header class="intro">
      <Image src={profile} alt="Portrait of Fynn Datoo" width={64} height={64} class="avatar" />
      <div>
        <p class="name">{SITE_TITLE}</p>
        <p class="bio">{SITE_BIO}</p>
        <SocialLinks />
      </div>
    </header>
    <div class="feed">
      {
        posts.length === 0 ? (
          <p class="empty">No posts yet.</p>
        ) : (
          posts.map((post) => <PostCard post={post} />)
        )
      }
    </div>
  </section>
</BaseLayout>

<style>
  .intro {
    display: flex;
    align-items: flex-start;
    gap: var(--space-4);
    padding-bottom: var(--space-8);
    border-bottom: 1px solid var(--border);
    margin-bottom: var(--space-2);
  }
  .avatar {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .name {
    font-weight: 600;
    margin: 0 0 var(--space-1);
    color: var(--text);
  }
  .bio {
    color: var(--muted);
    margin: 0 0 var(--space-3);
    font-size: 0.9375rem;
  }
  .feed {
    /* PostCard provides its own borders; this just lists them */
  }
  .empty {
    color: var(--muted);
    padding: var(--space-8) 0;
  }
</style>
```

- [ ] **Step 3: Replace `src/pages/blog/index.astro`**

```astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';
import PostCard from '../../components/PostCard.astro';
import { publishedPosts, sortByDateDesc } from '../../lib/posts';
import { SITE_TITLE } from '../../consts';

const posts = sortByDateDesc(publishedPosts(await getCollection('blog')));

const title = `Blog · ${SITE_TITLE}`;
const description = 'All posts.';
---

<BaseLayout title={title} description={description}>
  <section class="container container-prose">
    <h1>Blog</h1>
    <div class="feed">
      {
        posts.length === 0 ? (
          <p class="empty">No posts yet.</p>
        ) : (
          posts.map((post) => <PostCard post={post} />)
        )
      }
    </div>
  </section>
</BaseLayout>

<style>
  h1 {
    margin-bottom: var(--space-6);
  }
  .empty {
    color: var(--muted);
    padding: var(--space-8) 0;
  }
</style>
```

- [ ] **Step 4: Visual verification**

```bash
npm run dev
```

Visit:
- `http://localhost:4321/` → personal header with avatar + bio + social, then the "Hello" note rendered as a compact row
- `http://localhost:4321/blog/` → "Blog" heading, then the same compact note row
- Toggle dark mode — colors switch, avatar still looks fine

Then add a quick essay post for testing:

```bash
cat > src/content/blog/test-essay.md <<'EOF'
---
title: 'On the cost of premature abstraction'
description: 'Why I keep deleting my own helpers.'
pubDate: '2026-04-28'
type: 'essay'
tags: ['software', 'meta']
---

It started with a small refactor.
EOF
```

Reload `/` — should now show:
- Essay card on top (full card with description, "Essay" pill, larger title)
- Note row below (compact, just title + date)

Delete the test essay before committing:

```bash
rm src/content/blog/test-essay.md
```

Kill dev server.

- [ ] **Step 5: Commit**

```bash
git add src/components/PostCard.astro src/pages/index.astro src/pages/blog/index.astro
git commit -m "Add PostCard, rebuild homepage feed and blog index"
```

---

## Task 9: About page + RSS update

**Files:**
- Replace: `src/pages/about.astro`
- Replace: `src/pages/rss.xml.js`

**Background:**
- About page uses BaseLayout, the larger 144px avatar, and prose for the bio body. Content is intentionally placeholder — the user fills in real text later.
- RSS update: filter out drafts, include `categories` (tags) on each item.

- [ ] **Step 1: Replace `src/pages/about.astro`**

```astro
---
import { Image } from 'astro:assets';
import BaseLayout from '../layouts/BaseLayout.astro';
import Prose from '../components/Prose.astro';
import SocialLinks from '../components/SocialLinks.astro';
import profile from '../assets/profile.png';
import { SITE_TITLE } from '../consts';

const title = `About · ${SITE_TITLE}`;
const description = `About ${SITE_TITLE}.`;
---

<BaseLayout title={title} description={description}>
  <section class="container container-prose">
    <header class="intro">
      <Image src={profile} alt="Portrait of Fynn Datoo" width={144} height={144} class="avatar" />
      <h1>About</h1>
      <SocialLinks />
    </header>
    <Prose>
      <p>
        I'm Fynn. This is a personal technical blog where I write about software,
        systems, and what I'm working on or learning.
      </p>
      <p>
        Posts come in two flavors: <strong>essays</strong> are longer pieces I've
        spent real time on; <strong>notes</strong> are shorter — things worth
        recording but not worth hammering into a finished essay.
      </p>
      <p>
        You can subscribe via <a href="/rss.xml">RSS</a>.
      </p>
    </Prose>
  </section>
</BaseLayout>

<style>
  .intro {
    text-align: center;
    padding: var(--space-8) 0 var(--space-6);
  }
  .avatar {
    width: 144px;
    height: 144px;
    border-radius: 50%;
    margin-bottom: var(--space-4);
  }
  h1 {
    margin: 0 0 var(--space-4);
  }
</style>
```

- [ ] **Step 2: Replace `src/pages/rss.xml.js`**

```js
import { getCollection } from 'astro:content';
import rss from '@astrojs/rss';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';
import { publishedPosts, sortByDateDesc } from '../lib/posts';

export async function GET(context) {
  const posts = sortByDateDesc(publishedPosts(await getCollection('blog')));
  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      categories: post.data.tags,
      link: `/blog/${post.id}/`,
    })),
  });
}
```

- [ ] **Step 3: Verify build**

```bash
npm run build
```

Expected: build succeeds. Inspect `dist/rss.xml` — should contain the "Hello" post with `<category>meta</category>`.

```bash
npm run dev
```

Visit `http://localhost:4321/about/` → renders with the larger avatar, social links, and the prose bio. Theme toggle works.

Visit `http://localhost:4321/rss.xml` → valid RSS XML with the Hello post.

Kill dev server.

- [ ] **Step 4: Commit**

```bash
git add src/pages/about.astro src/pages/rss.xml.js
git commit -m "Rewrite about page and update RSS to filter drafts and emit tags"
```

---

## Task 10: OG image generation

**Files:**
- Modify: `package.json` (add satori + resvg-js)
- Create: `src/lib/og.tsx`
- Create: `src/pages/og/[slug].png.ts`
- Create: `public/og-default.png` (static fallback)

**Background:**
- Astro static endpoint `[slug].png.ts` returns a Response with image bytes. `getStaticPaths` enumerates blog posts; the endpoint generates one PNG per post at build time.
- `satori` takes JSX-ish nodes and returns SVG; `@resvg/resvg-js` rasterizes that SVG to PNG.
- Fonts: satori needs `.ttf` font files in memory. We download Inter Regular and Bold once at build using a top-level fetch in the og module. (Astro's font system serves fonts to the browser; satori needs them as bytes server-side.)
- The static fallback `/og-default.png` is a one-off image hand-generated below.

- [ ] **Step 1: Install satori and resvg**

```bash
npm install --save-dev satori @resvg/resvg-js
```

- [ ] **Step 2: Create `src/lib/og.tsx`**

```tsx
/* @jsxImportSource react */
// JSX is used as a node-tree input to satori. We don't run React here.
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const FONTS_BASE = 'https://cdn.jsdelivr.net/fontsource/fonts/inter@latest/latin-{w}-normal.ttf';

let cached: { regular: ArrayBuffer; bold: ArrayBuffer } | null = null;

async function loadFonts() {
  if (cached) return cached;
  const [regular, bold] = await Promise.all([
    fetch(FONTS_BASE.replace('{w}', '400')).then((r) => r.arrayBuffer()),
    fetch(FONTS_BASE.replace('{w}', '700')).then((r) => r.arrayBuffer()),
  ]);
  cached = { regular, bold };
  return cached;
}

export interface OgInput {
  title: string;
  type: 'essay' | 'note';
  date: string; // already-formatted, e.g. "Apr 28, 2026"
  siteTitle: string;
}

export async function renderOg({ title, type, date, siteTitle }: OgInput): Promise<Buffer> {
  const fonts = await loadFonts();
  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: '#ffffff',
          fontFamily: 'Inter',
          color: '#0f172a',
        },
        children: [
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                fontSize: 22,
                color: '#64748b',
                fontWeight: 500,
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      padding: '4px 14px',
                      borderRadius: 4,
                      fontSize: 18,
                      fontWeight: 700,
                      letterSpacing: 1.5,
                      textTransform: 'uppercase',
                      background: type === 'essay' ? '#dbeafe' : '#f1f5f9',
                      color: type === 'essay' ? '#2563eb' : '#64748b',
                    },
                    children: type === 'essay' ? 'Essay' : 'Note',
                  },
                },
                { type: 'div', props: { children: '·' } },
                { type: 'div', props: { children: date } },
              ],
            },
          },
          {
            type: 'div',
            props: {
              style: {
                fontSize: 72,
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: -1.5,
                maxWidth: 1056,
              },
              children: title,
            },
          },
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 24,
                color: '#64748b',
                fontWeight: 500,
              },
              children: [
                { type: 'div', props: { children: siteTitle } },
                { type: 'div', props: { style: { color: '#2563eb' }, children: 'fdatoo.dev' } },
              ],
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Inter', data: fonts.regular, weight: 400, style: 'normal' },
        { name: 'Inter', data: fonts.bold, weight: 700, style: 'normal' },
      ],
    },
  );

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
  });
  return resvg.render().asPng();
}
```

- [ ] **Step 3: Create `src/pages/og/[slug].png.ts`**

```ts
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { renderOg } from '../../lib/og';
import { SITE_TITLE } from '../../consts';

export async function getStaticPaths() {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.map((post) => ({
    params: { slug: post.id },
    props: { post },
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const { post } = props as { post: Awaited<ReturnType<typeof getCollection<'blog'>>>[number] };
  const date = post.data.pubDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const png = await renderOg({
    title: post.data.title,
    type: post.data.type,
    date,
    siteTitle: SITE_TITLE,
  });
  return new Response(png, {
    headers: { 'Content-Type': 'image/png' },
  });
};
```

- [ ] **Step 4: Create the static fallback `public/og-default.png`**

Run a one-off Node script to generate it (this only runs once — no need to add it to the repo as a script):

```bash
node --input-type=module -e "
import { renderOg } from './src/lib/og.tsx';
import { writeFileSync } from 'node:fs';
const buf = await renderOg({
  title: 'Fynn Datoo',
  type: 'note',
  date: 'Personal blog',
  siteTitle: 'fdatoo.dev',
});
writeFileSync('public/og-default.png', buf);
console.log('wrote public/og-default.png');
"
```

If that fails because Node can't import the .tsx directly, run it through tsx:

```bash
npx tsx -e "
import { renderOg } from './src/lib/og.tsx';
import { writeFileSync } from 'node:fs';
const buf = await renderOg({
  title: 'Fynn Datoo',
  type: 'note',
  date: 'Personal blog',
  siteTitle: 'fdatoo.dev',
});
writeFileSync('public/og-default.png', buf);
console.log('wrote public/og-default.png');
"
```

Verify `ls -la public/og-default.png` shows a non-zero file (~30-80 KB).

- [ ] **Step 5: Verify the build generates per-post OG images**

```bash
npm run build
```

Expected: build succeeds. Check that `dist/og/hello.png` exists and is a valid PNG.

```bash
ls -la dist/og/
file dist/og/hello.png
```

Expected output of `file` includes "PNG image data, 1200 x 630".

- [ ] **Step 6: Visual sanity check — open one of the OG images**

```bash
open dist/og/hello.png
```

(Or open it via Finder.) The image should show:
- "Note" pill in muted gray, "·", "May 1, 2026"
- Title: "Hello"
- Bottom row: "Fynn Datoo" left, blue "fdatoo.dev" right

Note: First build downloads Inter font files from jsdelivr. Subsequent builds within the same node process cache them, but a cold build always fetches. CI builds will fetch on every run — acceptable for a personal blog deploy that runs on push.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json src/lib/og.tsx src/pages/og/\[slug\].png.ts public/og-default.png
git commit -m "Generate per-post OG images with satori at build time"
```

---

## Task 11: Custom domain + GitHub Actions deploy

**Files:**
- Create: `public/CNAME`
- Create: `.github/workflows/deploy.yml`

**Background:**
- `public/CNAME` is copied verbatim into the build output. GitHub Pages reads it on each deploy and binds the custom domain.
- The workflow uses GitHub's official Pages actions: `actions/configure-pages`, `actions/upload-pages-artifact`, `actions/deploy-pages`. No third-party deploy actions.
- Node version pinned to 22.12 to match the `engines.node` constraint in `package.json`.
- The first deploy requires the user to enable Pages in repo settings (set Source to "GitHub Actions") and configure the `fdatoo.dev` custom domain there. DNS configuration (apex A records + www CNAME to user.github.io) is also outside the build — flagged in the spec.

- [ ] **Step 1: Create `public/CNAME`**

```bash
echo 'fdatoo.dev' > public/CNAME
```

Verify `cat public/CNAME` shows exactly `fdatoo.dev` (no trailing whitespace beyond the newline).

- [ ] **Step 2: Create `.github/workflows/deploy.yml`**

First make the directories:

```bash
mkdir -p .github/workflows
```

Then write the workflow:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '22.12'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm test

      - name: Astro check
        run: npm run astro check

      - name: Build
        run: npm run build

      - name: Configure Pages
        uses: actions/configure-pages@v5

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy
        id: deployment
        uses: actions/deploy-pages@v4
```

- [ ] **Step 3: Validate workflow YAML locally**

```bash
# Validate that the YAML parses
node -e "console.log(require('js-yaml').load(require('fs').readFileSync('.github/workflows/deploy.yml','utf8')) ? 'ok' : 'fail')" 2>/dev/null \
  || python3 -c "import yaml; yaml.safe_load(open('.github/workflows/deploy.yml'))" \
  && echo "yaml ok"
```

(One of those two commands will succeed depending on what's installed. If neither does, just visually inspect the YAML for obvious indentation mistakes.)

- [ ] **Step 4: Final full-build verification**

```bash
npm test && npm run astro check && npm run build
```

Expected: tests pass, type check passes, build succeeds. `dist/` should contain:

```bash
ls dist/
# Expected to include: index.html, blog/, tags/, og/, about/, rss.xml, sitemap-index.xml, CNAME, og-default.png, _astro/, favicon.ico, favicon.svg
```

```bash
cat dist/CNAME
# Expected: fdatoo.dev
```

- [ ] **Step 5: Commit and push**

```bash
git add public/CNAME .github/workflows/deploy.yml
git commit -m "Add custom domain and GitHub Actions deploy workflow"
```

**Do not push to main until the user has verified Pages settings in the repo are configured for "GitHub Actions" deployment.** Push when ready:

```bash
git push origin main
```

The workflow will run on push. First successful deploy publishes to `<user>.github.io/<repo>` initially; once the custom domain is confirmed in repo Pages settings, subsequent deploys serve at `fdatoo.dev` (assuming DNS is configured).

- [ ] **Step 6: Post-deploy checklist (user actions, not workflow)**

These are user-facing reminders — the agent does not perform them:

- In repo Settings → Pages: set Source to "GitHub Actions"
- In repo Settings → Pages: set Custom domain to `fdatoo.dev`, enable HTTPS once available
- Configure DNS at the domain registrar:
  - Apex (`fdatoo.dev`) → A records to GitHub's Pages IPs (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) or ALIAS to `<user>.github.io`
  - `www` CNAME to `<user>.github.io`

---

## Self-review

After writing the plan, checked it against the spec.

**Spec coverage:**

| Spec section / requirement | Task |
|---|---|
| Goal (career signal + learning in public, unified feed) | All — embedded throughout |
| Astro static site, MDX, GitHub Pages | Task 1, Task 11 |
| Content schema (type, tags, draft) | Task 1 |
| One collection, badges only differentiate types | Task 5 (BlogPost), Task 8 (PostCard) |
| Tags as derived data | Task 6 (collectTags), Task 7 (tag pages) |
| Drafts excluded from feeds | Task 6 (publishedPosts), Task 8 (homepage/blog), Task 9 (RSS) |
| Routes: `/`, `/blog`, `/blog/[slug]`, `/tags`, `/tags/[tag]`, `/about`, `/rss.xml`, `/sitemap-index.xml` | Tasks 5, 7, 8, 9 |
| BaseLayout, BlogPost layout | Tasks 3, 5 |
| PostCard with note vs essay variants | Task 8 |
| Prose, Tag, ThemeToggle, SocialLinks, FormattedDate | Tasks 3, 4, 5, 7 (FormattedDate kept as-is from scaffold) |
| Inter + JetBrains Mono via Astro font system | Task 1 (note: uses `google()`, documented choice) |
| Color tokens, light/dark | Task 2, Task 3 (theme toggle) |
| Code blocks: Shiki dual themes | Task 1 (config), Task 2 (CSS for switch) |
| Density: 680/720px max widths | Task 2 (`--max-width`, `--max-width-prose`) |
| Type badge rendering | Task 5 (post header), Task 8 (essay card) |
| No CSS framework, hand-rolled | Task 2 |
| Profile pic moved, used at 64/144 | Tasks 1, 8, 9 |
| `consts.ts` updated with title/desc/bio | Task 1 |
| Footer simple | Task 4 |
| Custom domain + CNAME | Task 11 |
| GitHub Actions workflow | Task 11 |
| Auto OG images per post (1200×630) | Task 10 |
| Out of scope (no search, comments, etc.) | Honored — none of these are tasks |

**Placeholder scan:** No "TBD", "TODO", or "implement later" remain. Bio wording in `consts.ts` is intentionally placeholder content that the user will edit; flagged in Task 1 step 3.

**Type consistency:**
- `PostLike['data']` shape in posts.ts matches the schema in content.config.ts (added `heroImage?: unknown` since the lib is schema-agnostic; that's intentional).
- `publishedPosts`, `sortByDateDesc`, `collectTags`, `postsByTag` — same names used everywhere they're referenced.
- BaseHead's `ogImage?: string` prop matches BaseLayout's pass-through and BlogPost's `ogImage = /og/${slug}.png`.
- Task 5 creates a placeholder `Tag.astro`; Task 7 replaces it. The placeholder uses `name: string` props, matching the eventual signature, so no consumer breaks between tasks.

**Notes:**
- One spec deviation flagged inline: `fontProviders.google()` instead of `local()`. Same end result, less manual work, comment in `astro.config.mjs` documents why.
- Task 10 fetches Inter fonts from jsdelivr CDN at build time. This is a build-time external dependency; runtime is unaffected. Acceptable risk for a personal blog. If jsdelivr were ever down at deploy time, the workflow would fail and you'd retry — no production impact.
