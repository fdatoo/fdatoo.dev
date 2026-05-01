# Personal technical blog — design

**Date:** 2026-05-01
**Status:** Approved by user 2026-05-01 (pending final spec review)
**Owner:** Fynn Datoo
**Site:** fdatoo.dev (GitHub Pages, custom domain)

## Goal

A personal technical blog that serves two overlapping purposes: **career signal** (depth-of-thinking on display for peers and future collaborators) and **learning in public** (shorter, more frequent posts capturing what I'm working on). The site itself is the portfolio — there's no separate "projects" surface in v1.

## Scope

In: unified blog feed, essay + note post types, tags, dark mode, syntax highlighting, auto-generated OG images, RSS, about page, custom domain on GitHub Pages.

Out (deferred, no plan to add unless missed): search, comments, newsletter, post series, /now or /uses pages, math/mermaid, view counts, webmentions.

## Architecture

Astro 6 static site (already scaffolded). MDX for posts. Output is fully static HTML/CSS/JS, deployed to GitHub Pages via GitHub Actions on push to `main`. No server, no database, no client-side framework beyond Astro's islands (used only for the theme toggle).

## Content model

A single content collection at `src/content/blog/` containing `.md` and `.mdx` files. The collection schema (defined in `src/content.config.ts`):

```ts
{
  title: string
  description: string
  pubDate: Date
  updatedDate?: Date
  type: "essay" | "note"
  tags: string[]
  draft?: boolean
  heroImage?: ImageMetadata
}
```

**One collection, not two.** The unified feed is the contract — there are no separate essay/note sections, indices, or RSS feeds. Both types share the same layout and pipeline. They render with subtle visual differentiation in the feed (notes get a compact card variant — see PostCard below) and a small type badge on the post page itself.

**Tags are derived from frontmatter.** No separate tag collection. Tag pages walk the blog collection at build time.

**Drafts** (`draft: true`) are excluded from the feed, RSS, sitemap, and tag pages. The post still builds at its slug for preview, but is not linked from anywhere indexable.

The four placeholder posts from the Astro starter are deleted. The site launches with one or two real posts (or empty — both acceptable).

## Routes

| Route | Purpose |
|---|---|
| `/` | Personal header strip (avatar, one-line bio, GitHub + email), then unified blog feed |
| `/blog` | Same feed, no header strip — for direct linking |
| `/blog/[slug]` | Individual post page |
| `/tags` | Index of all tags with post counts |
| `/tags/[tag]` | All posts with that tag, reverse-chronological |
| `/about` | Longer bio, what I'm working on |
| `/rss.xml` | RSS feed (existing scaffold; extend to include `type` and `tags`) |
| `/sitemap-index.xml` | Sitemap (Astro integration; existing) |

## Layouts and components

**Layouts:**
- `BaseLayout.astro` — `<head>` (title, description, OG, theme color), header, footer, theme initialization. Used by every page.
- `BlogPost.astro` — extends Base. Adds post chrome: title, type badge, date, reading time, tags, optional hero image, prose container.

**Components:**
- `PostCard.astro` — renders a feed entry. Notes get a compact treatment (no hero, single-line excerpt, smaller title); essays get a full card (title, description, date, hero if present).
- `Prose.astro` — wrapper applying the typographic system to rendered MDX content (headings, paragraphs, lists, blockquotes, inline code, code blocks, links).
- `Tag.astro` — small pill linking to `/tags/[tag]`.
- `ThemeToggle.astro` — light / dark / system. Persists to `localStorage`. Uses `data-theme` on `<html>`. Inline script in `<head>` runs before paint to prevent flash.
- `SocialLinks.astro` — GitHub icon + email icon. Single-purpose component so future links (if I become active elsewhere) are a one-line addition.
- `FormattedDate.astro` — keep existing scaffold component as-is.

## Visual system

**Typography:**
- Replace Atkinson with **Inter** (UI + body) and **JetBrains Mono** (code). Both served through Astro's local font provider — no third-party requests, no FOUT.
- Body text 16-17px, line-height 1.6. Headings tight (1.15-1.25), letter-spacing -0.02em on the larger sizes.

**Color palette** (CSS custom properties on `:root`, overridden by `[data-theme="dark"]`):

| Token | Light | Dark |
|---|---|---|
| `--bg` | `#ffffff` | `#0b0f17` |
| `--surface` | `#fafafa` | `#0f172a` |
| `--text` | `#0f172a` | `#e2e8f0` |
| `--muted` | `#64748b` | `#94a3b8` |
| `--accent` | `#2563eb` | `#60a5fa` |
| `--border` | `#e2e8f0` | `#1e293b` |

**Code blocks** use Astro's built-in Shiki with twin themes: `github-light` and `github-dark`. Switching follows the theme toggle. Inline code uses `--surface` background with mono font.

**Density:** content width ~680px on post pages, ~720px on the feed. Generous vertical rhythm but not airy.

**Type badge:** small pill — `ESSAY` (accent color) or `NOTE` (muted color), uppercase, letter-spaced. Same pill on feed cards and at the top of post pages.

**No CSS framework.** Hand-rolled in `src/styles/global.css` plus per-component scoped `<style>` blocks. The starter's `global.css` is replaced wholesale.

## Identity

- The user's profile pic at `profile-pic.png` (repo root) moves to `src/assets/profile.png` and is committed there. Astro's `<Image>` component handles optimization (avif/webp, multiple sizes).
- Avatar usage: ~64px in the homepage header strip, ~144px on `/about`. Same source image; Astro generates the resized variants.
- `src/consts.ts` updates: `SITE_TITLE = "Fynn Datoo"`, plus a `SITE_DESCRIPTION` and a one-line bio that the homepage and `<head>` both consume. Final wording authored by the user.
- Footer: copyright line, RSS link, GitHub link, email link. No nav duplication.

## Build and deploy

**Site origin:** `https://fdatoo.dev`. Set in `astro.config.mjs` (`site:`).

**GitHub Pages with custom domain:**
- Repo's Pages settings configured to deploy from GitHub Actions.
- Custom domain `fdatoo.dev` registered in Pages settings; `public/CNAME` contains `fdatoo.dev` so it survives republishes.
- DNS: A records pointing to GitHub Pages IPs (or `ALIAS`/`ANAME` for the apex), plus `www` `CNAME` to `<user>.github.io`. DNS configuration is the user's responsibility — outside the build.

**Workflow** (`.github/workflows/deploy.yml`): standard Astro deploy pattern — `actions/checkout`, `actions/setup-node` pinned to Node 22, `npm ci`, `npm run build`, `actions/upload-pages-artifact`, `actions/deploy-pages`. Triggers on push to `main`. No PR previews in v1.

**OG images:** auto-generated at build time. Per post, render a 1200×630 PNG using `satori` + `resvg-js` (or `@vercel/og` if simpler in Astro context — implementation plan picks one). Image contains: post title, date, type badge, accent stripe. Output to `dist/og/[slug].png`; the post's `<head>` references it. Falls back to a single site-wide `og-default.png` for non-post pages.

## Non-goals (explicit)

- No client-side routing, JS framework, or hydration beyond the theme toggle.
- No CMS, admin UI, or runtime — content is files in git.
- No pagination on the blog feed in v1 (acceptable until ~50 posts; revisit then).
- No comments, reactions, or any user-generated content.
- No analytics in v1. Plausible/Umami is a one-script-tag addition later if wanted.

## Risks and open questions

- **Custom domain assumption.** Spec assumes `fdatoo.dev` is owned and pointable to GitHub Pages. If not, swap to `<user>.github.io` and skip the CNAME — small change, no architectural impact.
- **OG image library choice.** `@vercel/og` and `satori` directly are both viable. Implementation plan will pick based on Astro 6 compatibility; the spec is agnostic.
- **Initial post content.** Spec doesn't dictate launch content. Reasonable to ship with zero posts (empty feed with a "soon" note) or one stub post.
