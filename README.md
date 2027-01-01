# Kaeden Monroe Portfolio

A minimal academic personal portfolio built with Astro.

## Project structure

```text
/
├── public/          # static assets
├── src/
│   ├── assets/      # optimized images (bio, projects)
│   ├── components/
│   ├── content/     # content collections (bio, projects)
│   ├── layouts/
│   ├── lib/         # content queries and helpers
│   ├── pages/       # file-based routes
│   └── styles/      # global styles and design tokens
├── astro.config.mjs
└── package.json
```

## Commands

All commands are run from the root of the project, from a terminal:

| Command                | Action                                           |
| :--------------------- | :----------------------------------------------- |
| `pnpm install`         | Installs dependencies                            |
| `pnpm dev`             | Starts local dev server at `localhost:4321`      |
| `pnpm build`           | Build your production site to `./dist/`          |
| `pnpm preview`         | Preview your build locally, before deploying     |
| `pnpm test`            | Tests the built site (run `pnpm build` first)    |
| `pnpm astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `pnpm astro -- --help` | Get help using the Astro CLI                     |
