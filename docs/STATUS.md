# Status

## Last done
- Cloned `Portfolio-KaedenMonroe` to `C:\Users\kaede\projects\Portfolio-KaedenMonroe` (`main`).
- Committed Groundwork setup, `.gitattributes` (LF normalization), `.prettierignore` (`backlog/`), `AGENTS.md`, `CLAUDE.md`, `docs/`, and `backlog/` (`9621b3d`).
- Completed `TASK-2` (bio/title, general 1-page resume, project writeups, aside section, and scaffolded carousel entries):
  - Redrafted and humanized `src/content/bio/index.md` (`20-person` VIP: Drones, dropped triathlons and build sprints line).
  - Installed `blader/humanizer` (`5.0.2`) globally (`~/.agents/skills/humanizer`, junctioned to `~/.claude/skills/humanizer` and `~/.gemini/config/skills/humanizer`) and ran it across portfolio prose and resume text.
  - Replaced `public/resume.pdf` with a broader 1-page Typst general resume covering MDI (incoming Summer 2027), VIP: Drones (`20-person`), both research labs (ML/AI Lab, Neuromuscular Biomechanics Lab), both TA roles (Test Lab TA, MEEG104 Technical Writing TA), selected projects, and verified skills. Dropped `Relevant Coursework` and header LinkedIn link; recorded both hard rules in `AGENTS.md` and `intern-search`'s `resume-structure.md`.
  - Added `placement: "carousel" | "aside"` discriminated union in `src/content.config.ts`, `getCarouselProjects()` / `getAsideProjects()` in `src/lib/content.ts`, and `src/components/ProjectAside.astro` (`Other Technical Work`) with `thermal-chamber-pid.md` and `data-center-thermal.md` live.
  - Scaffolded 4 draft carousel projects (`draft: true`, `~assets/projects/placeholder.svg`) with photo drop folders under `src/assets/projects/<slug>/`: `autonomous-pill-bottle-filler`, `robotic-arm-simulink`, `agentic-part-sourcing`, and `electronics-enclosures`.
  - Updated existing published carousel entries (`vip-drones`, `gait-sensor`, `wooden-frame-fea` confirmed Statics).
  - Verified full check suite passes: `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, and `pnpm build`.
- Completed `TASK-4`: resized `autonomous_flight.webp` to 1920x1440 (3x the desktop card), keeping its Display P3 profile and removing EXIF including GPS. Built output dropped from 2,957,820 to 893,996 bytes.
- Built `TASK-3`:
  - Every published carousel project has its own page at `/projects/<slug>` (`src/pages/projects/[slug].astro`) with the full writeup, photos and tags. Drafts get no page.
  - The home page shows only each project's photo, title and one-line subtitle, with email, LinkedIn and resume links beside the name, on a white background.
  - Project pages carry the contact links, and the wooden frame project is second in the carousel.
  - Visual rules are in `DESIGN.md`. `pnpm test` checks the built site (`tests/site.test.mjs`); it is not part of the Check command yet.

## Next
- `TASK-1`: Replace `src/assets/bio/avatar-placeholder.svg` with a real headshot (Goal 2).
- `TASK-5`: Drop real photos into `src/assets/projects/<slug>/` for the 4 scaffolded carousel projects, update `cover`/`coverAlt`, and flip `draft: false`.

## Waiting on the user
- Look over the `TASK-3` pull request before it is merged.
- Real headshot for `TASK-1` and photos for the 4 scaffolded carousel projects (`TASK-5`).
- Confirm whether `Minor: Mathematics` should be added to future resumes (omitted because `master-resume.yaml` omits it).
