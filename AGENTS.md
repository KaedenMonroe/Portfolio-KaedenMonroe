# Kaeden Monroe Portfolio

A minimal academic personal portfolio built with Astro 7, Tailwind CSS v4, Embla Carousel, and TypeScript, deployed on Netlify.

## Groundwork

- Goals: docs/GOALS.md
- Status: docs/STATUS.md
- Decisions: docs/decisions/
- Board: backlog/
- Check: `pnpm lint && pnpm format:check && pnpm typecheck && pnpm build`

## Design context

- Design rules: `DESIGN.md` (shared by Impeccable and `learn-taste`; created fresh as design work happens)
- Keep `docs/GOALS.md` as the source of what the portfolio is for, and `DESIGN.md` as the visual rules so they do not duplicate each other.

## Resume rules

- Do **not** include a `Relevant Coursework` line on `public/resume.pdf` or future resumes.
- Header line shows phone, email, and bare portfolio domain (`kaedenmonroe.me`) only — never location or LinkedIn.

## Commands

- `pnpm install` — install dependencies
- `pnpm dev` — local dev server (`localhost:4321`)
- `pnpm build` — production build to `./dist/`
- `pnpm preview` — preview `./dist/`
- `pnpm lint` / `pnpm format:check` / `pnpm typecheck` — quality checks
