# gjonpjer.github.io

Personal portfolio site of Gjonpjer Kola — Computer Science & Engineering at the
University of Michigan.

Static [Astro](https://astro.build) site. No UI framework, no CSS framework, and no
client-side JavaScript. Deployed to GitHub Pages by
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) on every push to `main`.

## Development

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static output to dist/
npm run preview  # serve the built site
```

Requires Node 22 or newer.

## Contributing

Read [AGENTS.md](AGENTS.md) first. It documents the design tokens, the non-negotiable
aesthetic constraints, the navigation invariant, and how to add a project.
