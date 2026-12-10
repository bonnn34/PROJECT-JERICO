Kind: service — independent design and digital studio, with a preserved professional portfolio.

# JERIQON V2: Phase 2 proposal for approval

Status: proposed, not implemented. This follows `JERIQON_MASTER_PLAN.md`. Approval of this direction would authorize a local prototype; it would not approve a final logo, deployment, or backend provisioning.

## 1. Brand and typography

Use **Human-Centered Technical Editorial**: warm paper, clear language, generous reading space, real project work, and restrained construction details. Keep Jerico Ibalin visible as the person behind JERIQON.

Retain the master plan's palette. Use colors by role rather than spreading every color across the page:

| Role | Light theme | Dark theme |
| --- | --- | --- |
| Page | Warm Ivory `#F5F2EB` | Soft Charcoal `#262822` |
| Main text | Soft Charcoal `#262822` | Warm Ivory `#F5F2EB` |
| Supporting text | Graphite Green `#414A40` | Natural Sand `#D5C8B5` |
| Decorative accent | Muted Olive `#879773` | Electric Lime `#DDF99B`, sparingly |
| Secondary surface | Natural Sand tint | Graphite Green tint |

Measured solid-color contrast: charcoal/ivory 13.33:1; graphite/ivory 8.24:1; lime/charcoal 12.84:1. Olive/ivory is only 2.80:1: do not use it for small text or the sole control boundary. Validate actual surfaces, focus indicators, hover, and disabled states separately.

Proposed type: **Space Grotesk 600** for headlines and the wordmark, **Manrope 400–600** for reading, **IBM Plex Mono 400–500** for short technical labels. Use local, licensed WOFF2 files and a small weight set. Verify font licensing and loading during the prototype. Keep Arial in the ATS résumé and print styles.

Body text starts at 16px/1.6. Technical labels start at 11–12px. Use fewer oversized uppercase headings. Set completed headings in solid ink; reserve outline lettering for brief construction states.

Wordmark direction: `JERIQON`, on one line, with a small JQ signature. Increase the header wordmark's readable size. Keep the committed JQ explicitly provisional until actual vector options receive approval. Do not replace the current identity assets during this audit.

## 2. Public structure and navigation

Recommend **Hybrid** as the initial public mode. Studio work and services become easy to understand while professional experience and career material stay directly accessible. The later CMS can choose Studio, Portfolio, or Hybrid explicitly. Do not infer a visitor's identity or intent.

Primary action: **View projects**. Secondary action: **View résumé**. Keep direct email and existing social destinations. The closing contact area has its own **Start a conversation** email action; it does not pretend to submit a form.

Proposed order, with all current content retained:

1. **Hero:** JERIQON, Jerico's attribution, existing tagline, plain service description, both actions, and the existing portrait. On mobile, actions appear before the portrait and above the first fold. On desktop, text and actions occupy the left column; portrait/work occupies the right.
2. **Project index:** retain all seven projects, three categories, counts, filters, project URLs, images, and case-study fields. Preserve the featured wedding project. Distinguish concept work from implemented work using existing labels.
3. **Profile:** retain the complete personal introduction, background, location, focus, and approach. Move contextual information into normal copy rather than tiny image captions.
4. **Capabilities:** retain all four groups and every listed skill. Use readable editorial rows with restrained tool details.
5. **Experience:** retain both roles, dates, organizations, and descriptions. Present them as a clear chronological list.
6. **Contact and footer:** retain working email, social links, résumé access, authorship credit, and navigation.

Use equal content edges and a shared spacing scale. Aim for a self-contained desktop hero. Let mobile sections and the full project index grow with their content. Do not remove projects, crop text, or impose rigid heights to satisfy a screen-count heuristic.

Keep all `/projects/[slug]` routes. Retain overview, role, tools, approach, highlights, outcome, and next-project navigation. Keep `/resume`, its downloadable PDF, and browser printing. Add `/portfolio` only in the approved prototype, using the same content source and career-focused presentation. It is currently a 404.

## 3. Architectural Wireframe Motion

Reuse `components/build-intro/` and preserve `components/construction/`. Maintain the real server-rendered page as the source for construction geometry.

Recommend a **5-second, hero-only default intro**:

| Time | Behavior |
| --- | --- |
| 0–600ms | Grid, column guides, and wordmark outlines establish the structure. |
| 600–1800ms | Designer cursors assemble the heading and action region. |
| 1800–3400ms | Existing portrait and content resolve in their real positions. |
| 3400–4400ms | Measurement guides align, then retreat. |
| 4400–5000ms | Finished page settles; navigation and content are fully available. |

No automatic tour through the whole page in the default intro. Keep the current 24-second construction sequence as an optional full replay. This preserves the existing animation while changing its default prominence.

Use at most two cursors on desktop and one on mobile in the short preset. Keep the existing cursor capacity for the full replay. Use olive, graphite, sand, and lime for the new preset; preserve original project artwork colors.

Skip is visible immediately and keyboard reachable. Escape finishes the intro. Moving keyboard focus into page content must finish the intro before focus can become hidden. Touch navigation remains ordinary. Reduced motion and disabled animation show the complete page immediately. Career presentation defaults to motion off. Returning visits skip the short intro; retain existing storage keys and provide an explicit compatibility plan before adding a persistent visit marker.

No-JS content remains visible. Keep image preloading independent of the animation engine. Preserve route cleanup, tab visibility handling, viewport cancellation, and safe operation when storage is unavailable. Keep hover responses subtle and optional; no required information depends on hover.

## 4. Copy and visual material

Voice card: **a thoughtful, practical independent maker; plain explanations; specific work; no invented outcomes or scale claims.** Keep the existing tagline pending approval. Preserve portfolio and résumé facts verbatim. Any later copy edit receives a content diff.

Use the existing portrait and actual project assets. No stock photography, generated portfolio proof, invented customers, or new performance figures. No asset slot is empty. Preserve violet inside existing project artwork; the site's new brand system uses the approved earth palette.

The existing domain remains the canonical until a real replacement is approved. Real contacts stay intact. Do not substitute `.example` addresses or disable working links to satisfy generic skill rules.

## 5. Bounded next phase

After direction approval:

1. Resolve the Next.js security patch in an isolated change and rerun verification before expanding the application.
2. Prototype the hero, shared header, palette/type tokens, and short motion preset locally on `jeriqon-v2`.
3. Show desktop/mobile and light/dark comparisons, plus reduced-motion behavior. Obtain approval of the rendered typography, logo artwork, and motion before applying the system throughout the site.
4. Carry the approved system through the project index, profile, capabilities, experience, case studies, and résumé shell. Keep résumé document typography and content stable.
5. Verify preservation against the audit baseline and rerun build, timeline, interaction, responsive, keyboard, and print checks.

Database/auth/storage remains Phase 3. Document and verify free-tier limits and commercial hosting terms at that point. No accounts, cloud resources, paid services, or production deployment are part of this approval.

## Approval requested

Approve or amend these direction choices: the earth palette with both themes; Space Grotesk / Manrope / IBM Plex Mono; wordmark-first identity exploration; Hybrid public structure; and the 5-second hero intro with the preserved full replay.

This document is the approval boundary requested by the user. The public redesign and final brand assets have not been changed.
