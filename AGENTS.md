# AGENTS.md

Guide for anyone — human or agent — picking up work on this repository.

## What this is

The personal portfolio site of **Gjonpjer Kola**, a Computer Science & Engineering
student at the University of Michigan. It was built for a class assignment with an
explicit rubric (see [Assignment rubric](#assignment-rubric)) and is intended to
survive as a real personal site afterward, so treat rubric items as hard constraints
rather than temporary scaffolding.

Static [Astro](https://astro.build) site, no UI framework, no Tailwind, zero
client-side JavaScript. Deployed to GitHub Pages at `https://gjonpjer.github.io`.

## Commands

```bash
npm install        # once
npm run dev        # dev server on http://localhost:4321
npm run build      # static output to dist/
npm run preview    # serve the built site
```

Node 22 or newer is required (`package.json` pins `engines.node >= 22.12.0`).

## Hard aesthetic rules

These came directly from the site owner. Do not relax them.

1. **No gradients. Anywhere.** Flat fills and hairline rules only. Gradients read as
   generic AI output and are the single thing most explicitly rejected.
2. **No maize (`#FFCB05`) and no blue.** The owner attends Michigan and deliberately
   does not want the school palette, nor the default "tech blue."
3. **Minimal, neoclassical, Greco-Roman.** Reference points are
   [alexcsalinas.com](https://www.alexcsalinas.com) for its warm sepia restraint and
   [mjiang.dev](https://www.mjiang.dev) for its academic sparseness.
4. **Almost no animation.** Only 150ms color and border transitions on interactive
   elements. Nothing scroll-triggered, nothing that moves on load.
   `prefers-reduced-motion` is already honored globally.
5. **Ornament, not photography.** There is no portrait of the owner on the site by
   choice. Visual interest comes from hand-authored SVG: an Ionic column capital, a
   Greek key meander, a laurel sprig, and the two architecture diagrams.

## Design tokens

All defined in [`src/styles/global.css`](src/styles/global.css) on `:root`. Never
hardcode a color; add a token if you need a new one.

| Token               | Value     | Used for                            |
| ------------------- | --------- | ----------------------------------- |
| `--parchment`       | `#f4efe6` | Page background                     |
| `--marble`          | `#fbf8f2` | Cards, footer, raised surfaces      |
| `--marble-sunk`     | `#efe8dc` | Inset surfaces, diagram nodes, code |
| `--ink`             | `#2a2320` | Body text                           |
| `--ink-muted`       | `#6b5f55` | Dates, captions, secondary text     |
| `--ink-faint`       | `#9a8d80` | Label microtype                     |
| `--terracotta`      | `#9c4a2f` | Links, accents, the one accent hue  |
| `--terracotta-deep` | `#6e3220` | Link hover                          |
| `--olive`           | `#6f7359` | Tags, diagram annotations           |
| `--rule`            | `#d9cfc0` | Hairlines                           |
| `--rule-strong`     | `#c4b6a2` | Borders, diagram strokes            |

**Type.** Three families, each with exactly one job:

- `--font-display` **Cinzel**, Roman inscriptional capitals. Wordmark and `h1` only.
- `--font-serif` **EB Garamond**. `h2` and `h3`, plus `.lede`.
- `--font-sans` **Inter**. All paragraph and UI text. Required by the rubric.

Self-hosted via `@fontsource`, imported at the top of `global.css`. No CDN.

**Measure and leading.** `--measure: 36rem` produces roughly 10–11 words per line at
the 17px body size, and body `line-height` is `1.5`. Both numbers are rubric
requirements — do not widen the column or open up the leading.

**Justification.** `.prose p`, `.prose li`, and `.justified` are justified with
`hyphens: auto`. The hyphenation is load-bearing: justified text in a 36rem column
opens rivers of whitespace without it. Justification is disabled below `26rem`
viewport width, where there are too few words per line for it to work.

## Structure

```
src/
  components/
    diagrams/          PaxosDiagram.astro, FileServerDiagram.astro
    ornaments/         ColumnCapital.astro, Meander.astro, Laurel.astro
  content/
    projects/          one markdown file per project; _skeleton-*.md are stubs
  data/site.ts         name, contact details, nav definition
  layouts/Base.astro   head, masthead nav, footer sitemap, JSON-LD
  lib/projects.ts      published-project query and path helpers
  pages/
    index.astro        home
    about.astro
    experience.astro
    resume.astro
    projects/
      index.astro
      [...slug].astro  renders one project from the collection
  styles/global.css    the entire design system
public/
  Gjonpjer_Kola_Resume.pdf
  favicon.svg
src/content.config.ts  project collection schema
```

### Navigation invariant

The rubric requires **every page to be reachable from every other page in one click.**
This is satisfied by two things working together:

- the masthead nav in `Base.astro` carries the five top-level pages, and
- the footer sitemap in `Base.astro` carries every top-level page *plus every
  individual project page*.

If you add a top-level page, add it to `nav` in [`src/data/site.ts`](src/data/site.ts)
and it will appear in both places automatically. Project pages are pulled from the
content collection, so they appear in the footer with no extra work. **Do not add a
page that is not reachable from the footer.**

There is deliberately no mobile disclosure menu. Five short items wrap onto a second
row on narrow screens, which keeps the one-click invariant true at every width and
keeps the site at zero client-side JavaScript.

## Adding a project

1. Create `src/content/projects/<slug>.md`. The filename becomes the URL:
   `/projects/<slug>/`.
2. Copy the frontmatter from
   [`_skeleton-project-three.md`](src/content/projects/_skeleton-project-three.md),
   which documents every field. The schema is enforced by
   [`src/content.config.ts`](src/content.config.ts) and the build will fail loudly on
   a missing or misspelled field.
3. Set `draft: false`. Drafts generate no page and appear in no listing, which is how
   the skeleton stubs stay invisible.
4. Set `featured: true` to surface it on the home page, and `order` to place it in the
   index.
5. Rebuild. The projects index, the home page, and the footer sitemap all update
   themselves.

To give a project a diagram, add a component under `src/components/diagrams/`, add its
key to the `diagram` enum in `src/content.config.ts`, and register it in the `diagrams`
map in [`src/pages/projects/[...slug].astro`](src/pages/projects/[...slug].astro).

### House style for project write-ups

Both existing write-ups follow the same shape, and new ones should. Lead with the
constraint that made the problem hard, name the naive approach and why it fails, then
spend the bulk of the page on the single most interesting design decision. Close with
what transferred to later work. A portfolio entry that reads like an expanded resume
bullet is not worth publishing.

### Academic integrity

The two current projects are coursework for EECS 482 and EECS 491. They are described
at the architecture level only. **Never publish source code or link a repository for a
course project.** Both pages say so explicitly. Keep that.

## Content sourcing rules

- The resume page reproduces the owner's actual resume **verbatim, including the phone
  number**, at his explicit instruction. The phone lives on one line in
  [`src/data/site.ts`](src/data/site.ts) as `contact.phone` and is rendered only on
  `/resume/` — never in the global footer. Removing it later is a one-line change.
- Do not invent biographical details. The personal-interests section of `/about/` is
  written at the category level on purpose, because the owner supplied categories and
  not specifics. There is a `TODO` comment in
  [`src/pages/about.astro`](src/pages/about.astro) marking exactly what to enrich.
- The Albanian American Student Organization website was considered as a project and
  **deliberately dropped**. Do not reintroduce it without asking.
- A startup the owner is involved with was also **deliberately omitted** from the
  entire site. Do not add it.

## Deploying

`.github/workflows/deploy.yml` builds on every push to `main` and publishes to GitHub
Pages. For it to work the repository must be named exactly **`gjonpjer.github.io`**,
and Pages must be set to **Settings → Pages → Source: GitHub Actions**.

`astro.config.mjs` sets `site: 'https://gjonpjer.github.io'` with no `base`, because a
user site serves from the domain root. If this ever moves to a project repository, a
`base` will be required and every absolute path in the codebase will need auditing.

## Assignment rubric

Keep these true. They are what the site is graded on.

- [x] An about page covering professional interests, plus some personal ones
- [x] A CV/resume built natively in the site rather than only a PDF
- [x] Every page reachable from every other page in one click
- [x] Logical cross-links, e.g. resume project entries link to their write-ups
- [x] Sans-serif paragraph text
- [x] Justified text in a narrow column, roughly 10 words per line
- [x] Consistent color scheme
- [x] Line spacing in the 1.15–1.5 range, not the loose default of a template
- [x] Real heading elements for hierarchy, not just enlarged bold paragraphs
- [x] Images that support the argument, and are work-related rather than merely pretty
- [ ] **At least three projects — currently two.** See below.

## Open TODOs

1. **Add a third project.** This is the one unmet rubric item. Two `draft: true`
   skeletons are waiting at `src/content/projects/_skeleton-project-*.md`; filling one
   in and flipping `draft` to `false` closes the gap with no other changes.
2. **Enrich the personal-interests paragraph** on `/about/` with specifics. Marked
   with a `TODO` comment in the file.
3. Consider a dark variant. It was deliberately deferred to avoid palette sprawl; if
   added, it must respect the no-gradient and no-blue rules.

## Verifying visual work

The Cursor in-IDE browser cannot reach `localhost` in this environment, so the SVG
ornaments and diagrams were verified by rasterizing them with `@resvg/resvg-js`
straight out of `dist/`. If you change diagram geometry, verify it rendered rather than
assuming — text overflow and overlapping labels are invisible in the source.

Note that resvg does not apply Astro's scoped stylesheets, so the diagram components
style themselves through classes that must be mirrored into the rasterizer script,
while the ornaments use presentation attributes and rasterize faithfully as-is.
