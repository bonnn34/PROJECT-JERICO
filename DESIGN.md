---
name: JERIQON
description: Human-Centered Technical Editorial for Jerico Ibalin's independent design and digital studio.
colors:
  ivory: "#f5f2eb"
  charcoal: "#262822"
  graphite: "#414a40"
  sand: "#d5c8b5"
  olive: "#879773"
  lime: "#ddf99b"
  paper-deep: "#e9e3d8"
  dark-paper-deep: "#30372e"
  light-line: "#b8b4a8"
  dark-line: "#747b6c"
typography:
  display:
    fontFamily: "Space Grotesk, sans-serif"
    fontSize: "clamp(64px, 18.6cqw, 112px)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Space Grotesk, sans-serif"
    fontSize: "clamp(38px, 5vw, 68px)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Space Grotesk, sans-serif"
    fontSize: "clamp(23px, 2.3vw, 32px)"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Manrope, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "IBM Plex Mono, monospace"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0.07em"
  action:
    fontFamily: "Manrope, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    letterSpacing: "0"
rounded:
  action: "4px"
  circle: "50%"
  capsule: "999px"
spacing:
  compact: "8px"
  action-gap: "12px"
  medium: "16px"
  action-inline: "20px"
  large: "24px"
  group: "32px"
  column: "40px"
  masthead: "48px"
  mobile-section: "64px"
  tablet-section: "80px"
  desktop-section: "112px"
components:
  button-primary:
    backgroundColor: "{colors.charcoal}"
    textColor: "{colors.ivory}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: "10px 20px"
  button-primary-dark:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.charcoal}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: "10px 20px"
  button-outline:
    textColor: "{colors.charcoal}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: "10px 20px"
  filter:
    rounded: "{rounded.action}"
    padding: "10px 16px"
  skill-tag:
    rounded: "{rounded.capsule}"
    padding: "6px 10px"
  icon-control:
    rounded: "{rounded.circle}"
    width: "44px"
    height: "44px"
---

# Design System: JERIQON

## Overview

**Creative North Star: "Human-Centered Technical Editorial"**

JERIQON is the studio brand; Jerico Ibalin is the professional identity. The implemented world combines geometric headings and comfortable reading text with the visual precision of a working drawing. Architectural rules, measurement overlays, the modular JQ mark and a restrained grid belong to this identity; they are user-pinned devices, not generic decoration to remove.

The page reads as an editorial portfolio with open project presentations, aligned edges and continuous sections sized by their content. Existing portrait artwork and actual project images provide the evidence. The JQ mark remains provisional, and this record does not imply final logo approval, production deployment or accessibility certification.

**Key Characteristics:**

- Solid geometric headings, readable body copy and small technical annotation.
- Ivory and charcoal surfaces with graphite, sand, olive and selective lime.
- Open editorial rows, thin rules and restrained geometric controls.
- Construction of the actual homepage, with usable actions and an immediate skip.

This is a scan of the current local Phase 2 implementation. The source authority is the cascade in `app/layout.tsx`: globals, construction, build intro, then `app/phase2.css`. `PRODUCT.md` and `docs/phase2/surface-brief.md` explain the approved direction. Rendered samples inspected: the supplied 1440px light and dark hero, 390px dark hero, and 1440px light full page.

## Colors

Warm paper and botanical neutrals support real project imagery without tinting it into the brand palette. The frontmatter owns the extracted values; the following describes their roles.

### Primary

- **Charcoal:** main text and filled actions in light mode; the page, contact and footer ground in dark mode.
- **Graphite:** reading support text and technical annotations in light mode; the about-mark panel in both themes.

### Secondary

- **Olive:** construction outlines and the provisional mark's accent; the light-theme purpose indicator.
- **Lime:** active actions and interaction signal in dark mode; contact action and arrow on the charcoal contact section in either theme.

### Neutral

- **Ivory:** the default page, header and work surface; primary text on charcoal.
- **Sand:** secondary reading text and annotations in dark mode, and supporting contact/footer text in either theme.
- **Paper deep / Dark paper deep:** quieter section and image-frame surfaces in the respective themes.
- **Light line / Dark line:** theme-specific structural separators and control strokes.

Light mode maps paper/ink/muted/signal to ivory/charcoal/graphite/graphite. Dark mode maps them to charcoal/ivory/sand/lime. The contact and footer retain their charcoal ground in both themes. The hero grid uses graphite at 3.5% opacity in light mode and sand at 3.5% in dark mode. Theme defaults to light and persists through the existing preference. Sidecar tonal ramps are synthesized preview strips, not additional shipped palette tokens.

**The Theme Role Rule.** Use semantic CSS properties for public surfaces and controls so the same component follows both themes; preserve the deliberately inverse contact and footer.

## Typography

**Display Font:** Space Grotesk, sans-serif fallback.  
**Body Font:** Manrope, sans-serif fallback.  
**Label/Mono Font:** IBM Plex Mono, monospace fallback.

All three are self-hosted WOFF2 files loaded by `next/font/local` with swap behavior. Corresponding OFL license files live in `public/fonts/`. The public mono face loads weight 400; an older 700 asset is present but is not the new loader's normative face.

### Hierarchy

- **Display:** the JERIQON hero wordmark uses the frontmatter display role. At widths up to 1100px it becomes 18.5cqw; at up to 800px it uses clamp(56px, 17cqw, 112px); at up to 520px it becomes 18.6cqw.
- **Headline:** section headings follow the headline role. Tablet reduces to clamp(36px, 6vw, 52px), line-height 1.15; phone uses 36px. The contact headline has a larger desktop ceiling of 80px.
- **Title:** project names follow the title role, with 25px on phones. Expertise and experience titles range from 24px to 36px, with 25px phone titles.
- **Body:** default reading text follows the body role; narrative copy commonly uses line-height 1.75–1.8. About paragraphs stop at 65ch; the hero description at 44ch, expanding to 52ch on tablet. Phone hero copy uses 15px.
- **Label:** technical annotations use the label role. Hero skill annotations shrink to 9px on phones; these compact annotations are not a minimum for new reading text.
- **Action:** sentence-case Manrope distinguishes main actions from mono annotations. Filters use 13px/500, reducing to 12px on phones.
- **Tagline:** Space Grotesk, weight 500, clamp(28px, 3.1vw, 44px), line-height 1.18, tracking -0.035em; phone size 28px.

**The Reading Role Rule.** Keep Manrope for public reading and actions, Space Grotesk for solid headings, and IBM Plex Mono for short technical context. The ATS résumé and print document retain their independent Arial/Helvetica typesetting.

## Layout

The shared shell is at most 1280px wide with 64px nominal side insets. Below 1100px the insets become 40px; below 800px, 32px; below 520px, 20px. Stable gutters are reserved on both sides of the browser, so screenshot edges can include that extra space.

The sticky header is 80px tall, falling to 72px below 800px. Its desktop links disappear below 900px; the menu remains available at every width. The standalone header résumé action disappears below 1100px.

The desktop hero has 1.15fr/0.85fr columns, a 64px gap and a bottom rail. Its minimum is max(720px, viewport height minus header), reducing to 660px below 1100px. At 800px and below it stacks, takes natural height, and places the actions before the portrait. Portrait ratio changes from 1.05 desktop to 1.7 tablet and 1.25 phone. At 520px and below both main actions fill the column.

Project presentations use a twelve-column grid: one leading full-width story with a 1.5fr/1fr split, followed by pairs of six-column projects, with 40px row and 24px column gaps. The leading story becomes a vertical presentation below 800px; the full collection becomes one column below 520px. Project artwork remains contained within framed media rather than cropped.

About and experience use 0.8fr/1.2fr columns with an 80px gap, reducing to 48px below 1100px and stacking below 800px. Expertise uses indexed, ruled rows with wrapping skill capsules. The common section spacing steps from desktop-section to tablet-section to mobile-section.

**The Continuous Section Rule.** Let real content determine section height. Preserve deliberate architectural rules and the 48px hero grid; do not force every section into one screen or remove native measurement geometry to satisfy rigid automation.

## Elevation & Depth

Public sections and project presentations are flat. Tonal surfaces, thin borders, artwork and open spacing create separation. The menu's earlier ambient shadow is explicitly removed by the Phase 2 layer. Main action and fine-pointer project hover lift by 2px; action press moves down 1px. Image hover uses a small scale of 1.03. These state transforms do not establish a resting card-shadow system.

The navigation backdrop uses a translucent black veil on desktop. Pointer measurement overlays remain an interaction layer, not additional content panels.

**The Flat Surface Rule.** Use tonal grounds and structural strokes for default depth; keep movement brief and attached to an actual interaction.

## Shapes

Main actions and category filters have gently eased corners using the action radius. Skill/tool tags retain capsules; theme, menu, identity-switcher and project-open controls use circles or pill geometry. Project image frames and the about graphic remain rectangular. The provisional modular JQ construction uses its own SVG geometry, precision ring and ticks; it is not a generic card motif.

Thin one-pixel rules are intrinsic to the architectural world: section boundaries, editorial rows, image frames and controls use them. They are not a requirement to box every paragraph.

## Components

### Buttons

Filled primary actions use the active theme pair; secondary actions are transparent with explicit ink text and an ink stroke, including during the short opening. Both have a 48px minimum height, action-radius corners and action typography. Hover lifts 2px; outlined actions fill with the active pair. Press moves down 1px. The contact action keeps lime/charcoal and changes to ivory/charcoal on hover.

Keyboard focus uses a two-pixel signal outline with five-pixel offset; inverse contact/footer/menu areas use lime. Anchor scroll margins account for the sticky header plus 24px.

### Filters and skill tags

Category filters are real buttons, at least 44px tall, with a one-pixel line stroke and active theme fill. Category counts are mono. Skill capsules are compact text annotations, not action targets. The hero skill list is separate: unboxed mono text divided with slashes.

### Project presentations

Project links are open compositions with no surrounding card background or resting shadow. Each has a rectangular artwork frame, a persistent circular open control and a geometric title. The featured story includes role/outcome context; its Selected Work tag follows the project title. Later items use compact metadata. Preserve actual project artwork and content rather than inventing proof or outcome metrics. Case-study overview content follows its heading without a separate pre-heading kicker.

### Navigation

The header combines the provisional JQ/JERIQON lockup, desktop links and compact utility controls. Text-link hover draws a one-pixel underline. The menu is a charcoal drawer up to 460px wide, becoming full width at the existing 800px global breakpoint. It uses numbered editorial links and an animation preference. Open navigation makes main content inert; Escape closes it and returns focus to its trigger.

### Contact and footer

The contact section leads with its large heading, followed by an unbordered annotation rail and the existing invitation, email and links. Social and footer arrows are inline SVG icons rather than text glyphs; they accompany the link labels without changing their destinations.

### Portrait and identity switcher

The existing illustrated portrait is framed with fine corner marks and a dimension overlay. The role beneath it changes using circular previous/next controls with 44px targets. The about monogram supports precision-guide interaction. Preserve the real asset and its credit/provenance trail.

### Actual-page construction

The short opening constructs the real hero in five seconds: two cursors on larger viewports and one below 700px. Dashed olive frames, selection handles, type reveal and grid lines align with live page elements. The full replay preserves the seven-phase sequence across the page, approximately 24 seconds (24,000ms from the current timeline). The shared `/portfolio` surface has no opening intro.

Header and actions remain usable. Skip, Escape, pointer/keyboard interaction, hash navigation, stored preference and reduced motion release or bypass the opening as implemented. Repeat visits remember completion; full and short replay remain explicit controls. Reduced motion removes transitions and hover transforms; without JavaScript the server-rendered content remains readable.

### Inputs / Fields

There is no public text-entry field in the redesigned homepage. Do not infer an input component or error-state palette from unrelated dashboard or framework components.

## Do's and Don'ts

### Do:

- **Do** preserve architectural rules, the real measurement grid and the provisional JQ geometry.
- **Do** use semantic theme roles and keep contact/footer deliberately inverse.
- **Do** let sections grow with real content and keep mobile actions before the portrait.
- **Do** retain existing project assets, honest evidence and the separate Arial résumé document.
- **Do** preserve keyboard focus, skip, reduced-motion and persistent preference behavior.

### Don't:

- **Don't** promote the provisional JQ mark into an approved final logo.
- **Don't** invent portfolio outcomes, substitute stock proof or imply production conformance.
- **Don't** turn compact technical annotations into a general small-body-text rule.
- **Don't** add generic card shadows or force content into viewport-height sections.

Documentation limits: the supplied full-page light capture contains blank lower project image frames while their source images are configured; this capture incompleteness is not an intended empty-image treatment. Legacy technical modules still carry some inherited font weights and utility styling. Neither is canonized here, repaired by this documentation pass, or evidence of an automated design-pass verdict.
