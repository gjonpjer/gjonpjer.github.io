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
   choice, and ornament is used very sparingly. The site currently renders exactly
   one decorative mark — a laurel sprig dividing two sections of the home page — plus
   the two architecture diagrams, which are explanatory rather than decorative.
   Separation everywhere else is a hairline rule.

   Two ornaments have been pulled back. A **Greek key meander** ran under the masthead
   and between sections; repeated across a full-width rule it read as busy and fought
   the minimalism, so it was deleted. Do not reintroduce it. The **Ionic column
   capital** (`ornaments/ColumnCapital.astro`) was removed from the home page hero but
   the component is kept for possible reuse. Before adding any ornament back, assume
   the answer is no.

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
`hyphens: auto` and `hyphenate-limit-chars: 7 3 3`. Justification is disabled below
`30rem` viewport width, where there are too few words per line for it to work.

Two rules here are load-bearing and were arrived at by fixing real bugs. Do not
undo them:

- **Hyphenation is mandatory with justification.** A 36rem justified column opens
  visible rivers of whitespace without it.
- **Never put `text-wrap: pretty` on justified text.** Chromium's implementation
  aggressively strips hyphenation, which stretches justified lines into exactly the
  rivers the hyphenation was added to prevent. `text-wrap: balance` on headings is
  fine and is already applied.

**What gets justified.** Long-form reading text only: `.prose` bodies, and
experience bullet points if a role still uses them. Short body copy uses `.copy`
and stays ragged-right — role summaries, card blurbs, `.lede`, captions, nav,
footer, and one-line notes. At two or three lines there are too few words for
justification to do anything but open gaps.

**Vertical rhythm.** Two tokens, both defined in `global.css`:

- `--section-gap` (3.5rem) for the space between major sections. Used by
  `section + section`, `.ornament-divider`, and the footer.
- `--copy-gap` (1rem, the Home intro paragraph gap) for consecutive body
  paragraphs. `.prose > p` and `.entry .copy` both use it. Do not invent a
  page-local paragraph margin.

An `.ornament-divider` already supplies separation, so `global.css` zeroes the top
margin of whatever follows one. Without that reset the divider's bottom margin
stacks with the next element's top margin and opens a dead gap of up to seven rems.

## Shared patterns, and where styles belong

Page-specific CSS lives in that page's `<style>` block. Anything used by more than
one page lives in `global.css`. This was not true initially and the pages drifted —
four copies of the same closing navigation with two different layouts, and duplicate
definitions of `.points`, `.degrees`, `.skills`, and `.related`.
If you find yourself pasting a rule into a second page, move it to `global.css`.

Existing shared pieces, all defined once:

- `.section-title` — a section heading with a trailing hairline. **One of only two
  heading treatments**, used for every major section including the resume's.
- `.label-heading` — microtype uppercase label over a list. The other of the two.
- `.entry` / `.entry-head` / `.entry-meta` / `.copy` / `.points` / `.degrees` /
  `.skills` — the experience entry vocabulary. `.copy` is short body text that
  must match Home paragraph type without picking up `.prose` justification.
- `.link-quiet` — a link that reads as plain text until hovered, for headings that
  are also links.
- `.card` / `.card-more` — the project card.
- `.with-figure` — body copy plus a 14rem plate, used on Home and About. How
  the image fills that track is page-specific: Home stretches and crops to the
  prose height; About keeps the photo's own ratio and has no caption.

Do not introduce a third heading treatment. If a section needs a different emphasis,
adjust one of the two rather than adding a variant.

## Structure

```
src/
  components/
    diagrams/          PaxosDiagram.astro, FileServerDiagram.astro
    ornaments/         ColumnCapital.astro, Laurel.astro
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

### Navigation

Every **top-level** page is one click from everywhere: the masthead nav and the
footer in `Base.astro` both carry all five. Add a new top-level page to `nav` in
[`src/data/site.ts`](src/data/site.ts) and it appears in both automatically.

**Individual project pages are nested, not globally linked.** They are reached
through the Projects tab and the projects index, which is the hierarchy the
assignment describes when it says project pages should sit under a Projects page.
The site owner chose this explicitly.

The tradeoff is deliberate and worth knowing before you "fix" it: reaching a specific
write-up from About or Experience, or hopping between the two write-ups, takes two
clicks rather than one. A "read on" block used to close every page and cover that gap;
it was removed as visual clutter. A footer column listing every project did the same
job earlier and was also removed. **Do not reintroduce either without asking** — both
have been deliberately deleted once already.

There is no mobile disclosure menu. Five short items wrap onto a second row on narrow
screens, which keeps the nav usable at every width and the site at zero client-side
JavaScript.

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

### Never name the course a project came from

Projects on this site do not identify the class they were built for — no course code,
no course title, not in frontmatter, a heading, a card, or the body text. The point is
that the work stands as engineering rather than as homework. The schema has no
`context` field precisely so there is nowhere to put one, and project pages carry a
generic "Project" eyebrow.

This rule is scoped to projects. Teaching EECS 491 as an instructional assistant is a
**job**, and it stays named on the home, experience, and resume pages.

Some of this work is coursework, so the academic integrity rule still holds: describe
architecture and decisions, publish no source, and link no repository. Both current
write-ups close by saying the source is not public without explaining why.

## Content sourcing rules

- The resume page is the PDF embed and download only. Native HTML of the resume
  (contact, education, skills, roles, projects) was removed at the owner's
  request. `contact.phone` still lives in [`src/data/site.ts`](src/data/site.ts)
  but is unused. Do not rebuild a native resume onto `/resume/` without asking.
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
- [ ] A CV/resume built natively in the site rather than only a PDF — `/resume/`
      is now the PDF embed and download only, by owner request. The native HTML
      was deleted; do not restore it without asking.
- [~] Every page reachable from every other page in one click — true for all five
      top-level pages. Individual project write-ups are nested under Projects and take
      two clicks from About or Experience. Deliberate; see [Navigation](#navigation).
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

## Gotchas

**`compressHTML` is deliberately off** in `astro.config.mjs`. Astro's HTML compressor
deletes the newline between a text node and an inline element that starts on the next
source line, so this:

```astro
<p>
  Alongside coursework I teach
  <a href="/experience/">EECS 491, Distributed Systems</a>, where I run ...
</p>
```

shipped as `teach<a ...>EECS 491`, rendering "teachEECS 491" and, because the glued
result is one long unbreakable token, blowing a hole in the justified line. Leaving
source whitespace intact costs a few bytes and removes a whole category of silent
bug. Do not turn compression back on.

A guard against regressions is worth keeping in mind: scan `dist/` for a word
character immediately adjacent to an `<a>`, `<strong>`, `<em>`, or `<code>` tag.

## Verifying visual work

The Cursor in-IDE browser cannot reach `localhost` in this environment, so the SVG
ornaments and diagrams were verified by rasterizing them with `@resvg/resvg-js`
straight out of `dist/`. If you change diagram geometry, verify it rendered rather than
assuming — text overflow and overlapping labels are invisible in the source.

Note that resvg does not apply Astro's scoped stylesheets, so the diagram components
style themselves through classes that must be mirrored into the rasterizer script,
while the ornaments use presentation attributes and rasterize faithfully as-is.
