---
id: TASK-3
title: Explore design improvements and capture DESIGN.md
status: In Progress
assignee:
  - '@claude-51628394'
created_date: '2026-12-31T20:45:14Z'
updated_date: '2027-01-01T02:02:19Z'
field_updated_at:
  status: '2026-12-31T21:29:17.557Z'
  assignee: '2027-01-01T02:02:19.227Z'
  content: '2026-12-31T21:29:42.984Z'
labels: []
dependencies: []
references:
  - agent-aa994fa95730ee08c
priority: medium
type: enhancement
ordinal: 3000
workflow_history:
  - at: '2026-12-31T20:45:14Z'
    status: To Do
  - at: '2026-12-31T21:29:17Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Goal 3: After content updates, run /impeccable init (or critique) and /prototype to explore visual/layout ideas against the minimal baseline, recording chosen rules in DESIGN.md.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Design rules captured in DESIGN.md without duplicating docs/GOALS.md
- [ ] #2 Any adopted changes preserve WCAG AA contrast, prefers-reduced-motion, and Netlify static build
- [ ] #3 Carousel projects show only a title and one line; the title and active photo link to /projects/<slug>, which shows the full writeup, gallery photos and tags
- [ ] #4 Background is white, and email and LinkedIn links are visible beside the name on phone and desktop
- [ ] #5 On phones there is no large empty gap before the first project and the caption lines up with the text
- [ ] #6 Visitors can move between projects by swipe, by clicking position marks or a neighboring photo, and by keyboard; there are no arrow buttons
<!-- AC:END -->
