---
name: Kaeden Monroe Portfolio
description: One quiet text column on white, with project photos as the only large elements
colors:
  bg-primary: "#ffffff"
  text-primary: "#17191c"
  text-secondary: "#4b5563"
  accent: "#00539f"
  accent-hover: "#003f79"
  border: "#e2e4e7"
  mark: "#858b94"
typography:
  headline:
    fontFamily: "Inter, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Inter, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.5
  label:
    fontFamily: "Inter, sans-serif"
    fontSize: "0.875rem"
rounded:
  md: "6px"
---

# Design System: Kaeden Monroe Portfolio

The tokens live in `src/styles/global.css`. If this file and the code disagree, fix one of them in the same change.

## Overview

Text and photos on a white page. There are no cards, shadows, gradients, icons or decorative color. Project photos carry the visual weight, and everything else stays plain.

## Colors

- **White** (`#ffffff`) is the only background.
- **Near-black** (`#17191c`) for text. **Gray** (`#4b5563`) for supporting lines: title line, subtitles, tags, dates.
- **UD blue** (`#00539f`, hover `#003f79`) means "you can click this" or "you are here". Never use it as decoration.
- **Mark gray** (`#858b94`) is only for inactive position marks. At 3.4:1 on white it is too light for text.
- **Border** (`#e2e4e7`) is only for hairlines between list rows.

## Typography

Inter everywhere, with a system sans-serif fallback. Only the regular weight is loaded, so size and color set the hierarchy, not boldness.

| Use                                    | Size                              |
| :------------------------------------- | :-------------------------------- |
| Project page title                     | 26px, 22px on phones, balanced    |
| Name on the home page                  | 20px                              |
| Body, captions' titles, page subtitles | 16px (project writeups 1.6 lines) |
| Contact links                          | 15px                              |
| Caption subtitles, tags                | 14px                              |
| Other work: subtitles and text         | 14px                              |
| Other work: tags and years             | 12px                              |

Links are always underlined, so color is never the only cue.

## Layout

- One centered text column, at most 42rem wide, with at least 24px on each side. Navigation, bio, captions, other work and project pages all share its left edge through one gutter token.
- Only the photo strip runs the full width of the window.
- Related lines sit 2 to 6px apart, paragraphs 12 to 14px, and blocks 22px. The strip starts 44px below the bio, 32px on phones. Do not center a section in the viewport or give it a minimum height.
- Phone layout changes at 640px.
- The home page shows a project's photo, title and one-line subtitle. Writeups, tags and extra photos belong on the project page.

## Shapes

Photos have 6px corners and keep their own proportions; only a narrow screen may crop a carousel photo. The avatar is round.

## Components

### Contact links

Email, LinkedIn and Resume sit under the title line beside the name on the home page, and at the top of each project page, opposite the link back. On narrow screens they wrap below it. They do not repeat in the navigation.

### Carousel

- Photos are 380px tall, 235px on phones, and as wide as the cover's proportions allow. A build error stops a cover that is too narrow or too wide.
- The active photo's left edge always sits on the text column, including the last one. Neighbors show at 55% opacity, 85% on hover, and at least part of the next one is visible.
- The title and the active photo open the project page. A neighbor moves into place first. A drag never opens anything.
- Dash-shaped marks show the position: 20 by 2px, or 3px and blue when active, inside a 32 by 44px target. There are no arrow buttons.
- Swipe, sideways trackpad scroll, marks, and the arrow, Home and End keys all move it.
- The caption area reserves the height of the longest caption, so nothing below it jumps.

### Project page

In order: link back to all projects with the contact links on the same row, title, subtitle, cover (at most 420px tall, left-aligned), writeup, two-column photos, tags as one plain line, link to the next project. Give every image explicit output sizes, with no single file above 600 KB.

## Motion

Only the carousel moves, plus a 200ms opacity fade on its photos. With `prefers-reduced-motion`, both are instant. Nothing animates on load or on scroll.

## Accessibility

- Text contrast is at least 4.5:1, and controls at least 3:1.
- Every focusable element shows a 2px blue outline.
- Carousel photos are links but not tab stops, because the title link beside them goes to the same place. Hidden captions are not tab stops either.
- A polite live region reads the title and subtitle once a move settles, and stays silent on load.
- Without JavaScript, every project title is listed as a link and the marks are hidden.
- Alt text describes what the photo shows.
