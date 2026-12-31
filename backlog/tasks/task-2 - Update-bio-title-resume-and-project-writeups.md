---
id: TASK-2
title: Update bio, title, resume, and project writeups
status: Done
assignee: []
created_date: '2026-12-31T20:45:13Z'
updated_date: '2026-12-31T21:05:50Z'
field_updated_at:
  status: '2026-12-31T21:05:50.929Z'
  content: '2026-12-31T21:05:50.929Z'
labels: []
dependencies: []
priority: high
type: task
ordinal: 2000
workflow_history:
  - at: '2026-12-31T20:45:14Z'
    status: To Do
  - at: '2026-12-31T20:52:13Z'
    from: To Do
    status: In Progress
    checked: {ac: [1, 2]}
  - at: '2026-12-31T21:01:24Z'
    checked: {ac: [3, 4]}
  - at: '2026-12-31T21:05:50Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Goal 2: Bring src/content/bio/index.md, public/resume.pdf, and project writeups in src/content/projects/ up to date before visual polish.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Bio and title in src/content/bio/index.md reflect current status
- [x] #2 public/resume.pdf updated if stale
- [x] #3 Project entries in src/content/projects/ are accurate and current
- [x] #4 pnpm lint, format:check, typecheck, and build pass
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Redrafted bio (removed build sprints), compiled broader 1-page general public/resume.pdf via Typst (MDI, 2 research labs, 2 TA roles), added placement schema (carousel|aside) and ProjectAside.astro with thermal-chamber-pid and data-center-thermal live, and scaffolded 4 draft carousel projects with photo folders under src/assets/projects/.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Redrafted and humanized bio (20-person VIP: Drones, dropped triathlons & build sprints), rebuilt general 1-page public/resume.pdf via Typst (MDI, 2 research labs, 2 TA roles, no Relevant Coursework, no header LinkedIn), recorded coursework/header rules in AGENTS.md & intern-search resume-structure.md, added carousel|aside schema + ProjectAside.astro with thermal-chamber-pid and data-center-thermal live, updated existing 3 carousel entries, and scaffolded 4 draft carousel entries with photo folders.
<!-- SECTION:FINAL_SUMMARY:END -->
