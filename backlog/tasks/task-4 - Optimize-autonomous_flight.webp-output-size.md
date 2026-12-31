---
id: TASK-4
title: Optimize autonomous_flight.webp output size
status: To Do
assignee: []
created_date: '2026-12-31T20:45:14Z'
labels: []
dependencies: []
priority: low
type: chore
ordinal: 4000
workflow_history:
  - at: '2026-12-31T20:45:15Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Build notes src/assets/projects/vip-drones/autonomous_flight.webp outputs at 2.89 MB. Re-encode or resize to reduce page weight without visible degradation.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Built output for autonomous_flight.webp is substantially smaller than 2.89 MB with acceptable visual quality
- [ ] #2 pnpm lint, format:check, typecheck, and build pass
<!-- AC:END -->
