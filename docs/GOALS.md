# Goals

## Goals, most important first
1. **Win over engineering, robotics, and controls recruiters and hiring managers first (research labs second).** A visitor understands what Kaeden builds, sees credible project evidence, and can open the resume or get in touch within ~15 seconds.
2. **Keep the portfolio accurate and current before polishing it.** Real headshot replacing the placeholder avatar, up-to-date bio/title/resume, and current project writeups matter more than visual flourishes.
3. **Favor a minimal, academic-credible baseline while staying open to exploring.** Start from the restrained look (Inter, near-white canvas, UD blue accent, bio + horizontal carousel, minimal motion), but stay willing to explore stronger visual or layout ideas via `/prototype` and `/impeccable` when they earn their place.

## Tradeoffs
- When **current, accurate content** and **visual or interaction polish** conflict, choose **content**, because a plain page with real, current work beats a polished page with a placeholder avatar and stale details.
- When **extra depth** (e.g., individual project detail pages) and **fast scannability on one page** conflict, choose **fast scannability** unless the carousel alone leaves recruiters short of credible evidence.
- When **exploring a new visual direction** and **staying with the current minimal look** conflict, keep the minimal baseline unless a prototype clearly beats it for Goal 1 without adding heavy motion.

## Hard limits
- Never break static deployment on Netlify.
- Never drop below WCAG AA contrast or ignore `prefers-reduced-motion`.
- Never commit local AI/editor tooling (`.agents/`, `.claude/`, `.vscode/`, `.husky/`, `skills-lock.json`) to the public repo root.

## Not goals
- A blog or writing platform.
- A dark mode toggle (for now).
- A CMS or database.
- Heavy animations or adding a heavy JS framework solely for animations.
