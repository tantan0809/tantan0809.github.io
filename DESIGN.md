---
name: Minimalist Robotics Engineering
description: A restrained technical system for clear engineering presentation.
colors:
  canvas: "#f8fafc"
  surface: "#ffffff"
  surface-raised: "#edf2f8"
  foreground: "#142238"
  muted: "#4d6079"
  subtle: "#61738b"
  accent: "#2463eb"
  link: "#1e53c7"
  accent-soft: "#e7efff"
  rule: "#d5deea"
  control-border: "#7e8da3"
  focus: "#1e53c7"
  primary: "#1e53c7"
  on-primary: "#ffffff"
  success: "#176b47"
  success-bg: "#e8f4ed"
  warning: "#805200"
  warning-bg: "#fff2d6"
  error: "#b42333"
  error-bg: "#fff0f1"
  dark-canvas: "#0d1117"
  dark-surface: "#161b22"
  dark-surface-raised: "#202a38"
  dark-foreground: "#eef3fa"
  dark-muted: "#aebdd2"
  dark-subtle: "#95a6be"
  dark-accent: "#3b82f6"
  dark-link: "#8dbbff"
  dark-accent-soft: "#142b4c"
  dark-rule: "#303d50"
  dark-control-border: "#64748b"
  dark-focus: "#a9ccff"
  dark-primary: "#8dbbff"
  dark-on-primary: "#0d1a2e"
  dark-success: "#82d4ac"
  dark-success-bg: "#122b23"
  dark-warning: "#f0c16d"
  dark-warning-bg: "#302410"
  dark-error: "#ffb3bd"
  dark-error-bg: "#351b25"
typography:
  display:
    fontFamily: Inter, ui-sans-serif, system-ui, sans-serif
    fontSize: clamp(2.75rem, 5.6vw, 5.25rem)
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.04em
  headline:
    fontFamily: Inter, ui-sans-serif, system-ui, sans-serif
    fontSize: clamp(1.875rem, 3vw, 2.5rem)
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.035em
  title:
    fontFamily: Inter, ui-sans-serif, system-ui, sans-serif
    fontSize: 1.375rem
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.02em
  body:
    fontFamily: Inter, ui-sans-serif, system-ui, sans-serif
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: Inter, ui-sans-serif, system-ui, sans-serif
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.65
  technical:
    fontFamily: '"JetBrains Mono", ui-monospace, monospace'
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.65
  button:
    fontFamily: Inter, ui-sans-serif, system-ui, sans-serif
    fontSize: 0.9375rem
    fontWeight: 600
    lineHeight: 1.4
  status:
    fontFamily: Inter, ui-sans-serif, system-ui, sans-serif
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.5
rounded:
  control: 0.5rem
  media: 0.75rem
  tag: 0.375rem
spacing:
  "1": 0.25rem
  "2": 0.5rem
  "3": 0.75rem
  "4": 1rem
  "6": 1.5rem
  "8": 2rem
  "12": 3rem
  "16": 4rem
  "24": 6rem
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.control}"
    padding: .75rem 1.25rem
    typography: "{typography.button}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.control}"
    padding: .75rem 1.25rem
    typography: "{typography.button}"
  button-secondary-hover:
    backgroundColor: "{colors.surface-raised}"
  button-ghost:
    backgroundColor: transparent
    textColor: "{colors.link}"
    rounded: "{rounded.control}"
    padding: .75rem 1.25rem
    typography: "{typography.button}"
  button-ghost-hover:
    backgroundColor: "{colors.accent-soft}"
  tech-tag:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted}"
    rounded: "{rounded.tag}"
    padding: .25rem .625rem
    typography: "{typography.technical}"
  status-neutral:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.muted}"
    rounded: "{rounded.tag}"
    padding: .25rem .625rem
    typography: "{typography.status}"
  status-completed:
    backgroundColor: "{colors.success-bg}"
    textColor: "{colors.success}"
    rounded: "{rounded.tag}"
    padding: .25rem .625rem
    typography: "{typography.status}"
  status-in-development:
    backgroundColor: "{colors.warning-bg}"
    textColor: "{colors.warning}"
    rounded: "{rounded.tag}"
    padding: .25rem .625rem
    typography: "{typography.status}"
  project-media:
    backgroundColor: "{colors.surface-raised}"
    rounded: "{rounded.media}"
  empty-state:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.media}"
    padding: 2rem
  video-container:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.media}"
---

# Design System: Minimalist Robotics Engineering

## Overview

**Creative North Star: "Minimalist Robotics Engineering"**

A restrained editorial technical specimen: cool neutral surfaces, deliberate Inter hierarchy and a blue action vocabulary keep engineering content easy to scan. JetBrains Mono identifies technologies and technical labels without turning prose into a terminal.

This records the implemented reusable components and light/dark behavior. The development composition is a labeled generic demonstration, not a final portfolio page or evidence of engineering achievements. Technical review is complete for this iteration; owner visual approval remains pending.

**Key Characteristics:**

- Cool neutral surfaces with restrained blue emphasis.
- Readable sans-serif hierarchy and selective technical mono.
- One-pixel rules, moderate corners and flat surfaces.
- Useful missing-content states and deliberate media loading.

## Colors

The frontmatter records default light values under semantic names and matching dark values under dark-prefixed names. Runtime CSS uses the same semantic variable names in both themes.

### Primary

- **Engineering Blue** (accent): small brand and graphic emphasis.
- **Readable Blue** (link): linked text and editorial emphasis.
- **Action Blue / Action Text** (primary / on-primary): filled actions and their paired text.
- **Quiet Blue Wash** (accent-soft): restrained hover and preview-notice surfaces.
- **Focus Blue** (focus): visible keyboard outlines.

### Neutral

- **Cool Canvas** (canvas): the page ground.
- **Paper / Graphite Surface** (surface): controls, empty states and media containers.
- **Raised Tone** (surface-raised): fallback media, hover surfaces and neutral status.
- **Ink / Secondary Ink / Subtle Ink** (foreground / muted / subtle): primary, supporting and lower-emphasis text.
- **Fine Rule / Control Edge** (rule / control-border): decorative divisions and stronger meaningful boundaries.

Success and warning are functional status pairs with textual labels, not additional brand accents. Success/success-bg supports Completed and Evaluated; warning/warning-bg supports In development. Error/error-bg are defined theme tokens; an error component is not implemented.

### Named Rules

**The Semantic Pair Rule.** Use the foreground/background pair for the current theme; keep accent, link, primary action and focus as distinct roles.

## Typography

**Display and Body Font:** Inter with ui-sans-serif, system-ui and sans-serif fallbacks.
**Label/Mono Font:** JetBrains Mono with ui-monospace and monospace fallbacks.

Both are self-hosted WOFF2 with font-display swap. Inter is variable (100–900); the mono face is regular (400). Retain the supplied licenses and manifests.

### Hierarchy

- **Display:** h1 uses the frontmatter clamp, weight 600 and balanced wrapping. The preview caps its headline at 16ch and overrides the clamp responsively.
- **Headline / Title:** h2 defines major sections; h3 defines default card titles. Skill titles reduce to 1.125rem and experience titles to 1.25rem.
- **Body:** regular reading copy at the frontmatter role; paragraph measure is at most 70ch and project summaries at most 56ch.
- **Label / Technical:** captions and metadata use 0.875rem; technology tags use the technical mono role. Desktop navigation uses 0.9375rem.
- **Button / Status:** separate roles retain the implemented 1.4 and 1.5 line heights.

### Named Rules

**The Technical Mono Rule.** Use JetBrains Mono for technology labels and technical data. Keep headings, navigation and prose in Inter.

## Layout

The centered container is min(calc(100% - gutter * 2), 76rem), with gutter clamp(1rem, 4vw, 3rem). The frontmatter spacing scale is the shared four-pixel rhythm. Component-specific optical spacing remains where present in source.

Project grids use 1.15fr / 1fr columns with a 2rem gap. At max-width 47.999rem they become one column with a 3rem gap; section/experience headings and footer stack. Galleries auto-fit columns from min(100%, 20rem). This does not prescribe a project count.

The sticky header is at least 5rem tall, reducing to 4.5rem below 48rem. At max-width 47.999rem native details/summary navigation replaces desktop links. Escape restores the summary; selected links, outside click, focus leaving and desktop resize close the menu. Anchor offsets account for a 7rem header clearance.

The development composition has separate rules in src/dev/design-preview.css: its 2fr / 1fr hero becomes 1.8fr / 1fr below 64rem, then a single column below 48rem. The discipline diagram becomes a mobile horizontal row. Expertise/experience and laboratory grids stack below 48rem; skills become one column at 23rem. This sample composition and section sequence are not universal layout tokens.

Theme initialization follows the system unless an explicit light/dark preference is saved under portfolio-theme. An early initializer resolves theme before content; control labels update with state. The laboratory can restore system preference. Storage failures are tolerated; system changes apply while following system. CSS includes a dark fallback when no explicit data-theme exists.

## Elevation & Depth

Canvas/surface/raised-tone changes, rules and whitespace convey depth. No box shadows or blur layers are implemented. The sticky header uses stacking order only. The one-pixel primary-action hover lift is an interaction cue.

### Named Rules

**The Flat Surface Rule.** Use surface tone and one-pixel rules to establish hierarchy. The implemented system has no box-shadow vocabulary.

## Shapes

Moderate control corners use rounded.control; media, video and empty containers use rounded.media. Technology tags and status badges use rounded.tag. Borders are one pixel; empty states use a dashed control edge. Project/gallery media uses a 16:9 crop. Only loaded video/iframe receives a 16:9 ratio; its pre-load container grows to fit content. Icons are inline SVG; the timeline dot is a small geometric detail.

## Components

### Buttons

Compact actions have a 3rem minimum height, frontmatter padding/type, a 0.5rem gap and the control radius. Primary uses the action pair and hovers with translateY(-1px) plus brightness(0.95). Secondary uses surface, foreground and control-border; hover uses surface-raised. Ghost uses link text on transparent fill, with accent-soft hover. Disabled/loading states are native disabled buttons with raised-tone fill, muted text, rule border and no lift/filter; loading exposes aria-busy.

Interactive focus is a 3px focus-color outline offset by 4px. Transitions use 180ms and cubic-bezier(0.16, 1, 0.3, 1). Reduced motion removes animation/transitions and the primary hover lift.

### Chips

Technology tags are passive labels with a fine border, surface fill and mono text. Status badges use regular text and neutral/success/warning pairs. Both use the smaller radius and wrap without truncation; neither implies a filter or selectable state.

### Cards / Containers

Project cards are open editorial blocks without an outer fill/border/shadow. Their framed media is followed by 1.5rem top padding for the body. Titles link only when a valid destination exists. Missing images have a labeled fallback. Skill cards have a top rule and 1.5rem vertical padding. Experience items have a left rule and small blue timeline dot.

### Empty States

A dashed control-edge border, media radius, surface fill, icon and title explain absent content. Regular padding/minimum height is 2rem/12rem; mobile uses 1.5rem/10rem. Compact uses 1.5rem/8rem, subject to the mobile cascade. Unavailable links and optional data are omitted.

### Navigation

Desktop links use muted text; hover/current uses foreground. Current-page links are underlined and expose aria-current. Icon controls are 2.75rem square with control corners and raised-tone hover. The mobile panel spans the canvas below the header with ruled rows at least 3rem high. A skip link appears on keyboard focus.

### Media

Gallery images have media corners, a fine rule, 16:9 crop and captions. Video loaders have a 14rem minimum height and content-driven height. Media loads on request; local playback has controls and no autoplay; iframes have titles. Loaded media receives focus and the frame draws focus-within so clipping does not hide it. No input-field pattern exists in this component set.

## Do's and Don'ts

### Do:

- Do use semantic variables and their dark-theme overrides.
- Do retain control/media/tag corner roles and naturally wrapping long content.
- Do preserve useful missing-content states and omit unavailable actions.
- Do retain visible keyboard focus, descriptive alternatives and reduced motion.
- Do label development fixtures and exclude them from production.

### Don't:

- Don't replace the pinned Inter/JetBrains Mono pairing with an unrelated identity.
- Don't introduce neon effects, fake terminal output or fabricated engineering metrics.
- Don't treat conceptual diagrams or synthetic media as project evidence.
- Don't autoplay media or load embeds before a visitor requests them.
- Don't interpret technical checks as owner visual approval or formal accessibility conformance.
