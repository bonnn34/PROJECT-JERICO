# Manual triage of all 64 baseline findings

Each ID follows the original gate order, preserved in `design-findings-baseline.json`. Classification is the human assessment of the original finding, not the automated severity. The disposition explains the implemented response or the evidence for keeping it.

False positive: 23; High priority: 12; Intentional design decision: 15; Optional improvement: 10; Critical: 4.

| ID | Automated check | Classification | Decision / disposition |
| --- | --- | --- | --- |
| 1 | assets | False positive | Local Vercel endpoint is unavailable off Vercel; conditionally render the integration only in its hosting environment. |
| 2 | nav | High priority | Add directly visible desktop links; preserve the full menu on every width. |
| 3 | nav-covers | High priority | Move replay into a normal-flow bottom rail. Fixed controls appear only during the finite animation. |
| 4 | cut-text | High priority | Replace the clipped oversized identity viewport with a solid brand h1 and an unclipped identity switcher. |
| 5 | cut-text | High priority | Remove fixed text clipping and correct display line height and tracking. |
| 6 | no-visual | Intentional design decision | Profile is reading content with an interactive provisional mark. No arbitrary image-area quota. |
| 7 | no-visual | Intentional design decision | Capabilities are editorial rows of real skills, without invented decorative product UI. |
| 8 | no-visual | Intentional design decision | Experience is a readable chronology, without unrelated stock imagery. |
| 9 | cta | High priority | Add a clearly labelled Start a conversation mail action, retaining the real email link. |
| 10 | heading-scale | Optional improvement | Reduce closing display scale and use one coherent heading system. |
| 11 | text-contrast | High priority | Use graphite on ivory for supporting reading text; increase body sizes and line height. |
| 12 | text-contrast | False positive | The full-tour sample caught transitional opacity. Short mode leaves capabilities settled; final labels now use graphite. |
| 13 | text-contrast | False positive | Another transitional sample of capability opacity; verify settled colors rather than changing brand to match it. |
| 14 | text-contrast | False positive | Another transitional sample; remove non-hero hiding from the default experience. |
| 15 | text-contrast | High priority | Replace green small-text status with the graphite/sand supporting-text role. |
| 16 | focus-visible | Critical | Keyboard input finishes the intro before native focus advances; no focus trap in the animation. |
| 17 | focus-visible | Critical | Keep identity controls visible after native Tab completes construction; visible focus ring. |
| 18 | focus-visible | Critical | Keep actions visible during construction, and release motion before focus enters the page. |
| 19 | focus-visible | Critical | Release the full replay before focus can reach an unfinished project. |
| 20 | hero-enter | False positive | A bespoke actual-page entrance already existed; a missing kit-specific data-enter attribute does not prove absent motion. Preserve the signature instead. |
| 21 | moment-none | Intentional design decision | Architectural Wireframe Motion is the authored moment. Randomly dealt kit effects would dilute the approved identity. |
| 22 | hidden-content | False positive | Outlined lettering was visible without scripts; the checker treated transparent fill as hidden. Completed headings now use solid ink anyway. |
| 23 | hidden-content | False positive | Outlined profile heading was a visible style, not a script dependency. Solid ink now improves reading. |
| 24 | hidden-content | False positive | Outlined capabilities heading was visible; new system uses solid ink. |
| 25 | hidden-content | False positive | Outlined experience heading was visible; new system uses solid ink. |
| 26 | hero-screen | False positive | The active full-page tour had scrolled away from the hero during sampling. Default opening now stays in the hero. |
| 27 | hero-screen | False positive | Same active-tour scroll artifact, not an actual first-screen boundary. Verify resting hero independently. |
| 28 | section-height | Intentional design decision | All seven projects and complete titles take their natural height. No cropping or arbitrary two-screen limit. |
| 29 | section-height | Intentional design decision | Footer is a compact directory, not a forced 900px screen. |
| 30 | section-height | Intentional design decision | Reading sections grow to fit their content at zoom and across breakpoints. |
| 31 | section-height | Intentional design decision | No screen-grid snapping; ordinary continuous scrolling and accessible anchors. |
| 32 | section-air | Optional improvement | Reduce oversized section padding; use a consistent 64/80/112px responsive rhythm. |
| 33 | section-air | False positive | The active tour temporarily hid unbuilt capabilities. Default intro no longer hides non-hero content. |
| 34 | section-air | False positive | The full tour temporarily hid experience; it is fully present in the settled/default page. |
| 35 | section-air | False positive | Transient tour measurement, not empty source content. Default hero-only mode removes the condition. |
| 36 | section-air | Intentional design decision | Architectural rules are an explicit brand requirement. Preserve the filter separator and technical grid. |
| 37 | one-section | Intentional design decision | A continuous page can show adjacent sections; no forced viewport-height slabs. |
| 38 | one-section | Intentional design decision | Project index flows into the profile naturally; keep all projects. |
| 39 | one-section | Intentional design decision | Contact and experience can share a viewport during scrolling. |
| 40 | one-heading | Optional improvement | Make JERIQON the sole hero h1; identity is ordinary text, removing the extra h2. |
| 41 | one-heading | Optional improvement | Removing the extra hero h2 and reducing heading scale also removes this duplicate-heading condition. |
| 42 | container-edges | Optional improvement | Use shared shell edges and reserve scrollbar gutters on both edges for physical symmetry. |
| 43 | container-edges | Optional improvement | Use the same shell for the hero, with no asymmetric inner padding. |
| 44 | container-edges | Optional improvement | Align all sections to the shared 1280px maximum shell and symmetric gutters. |
| 45 | container-edges | False positive | The skip link must be outside the content flow and first in keyboard order. Keep it. |
| 46 | container-edges | False positive | React content wrappers and an aria-hidden SVG portal are valid structure, not visual misalignment. |
| 47 | container-edges | Optional improvement | Remove the right-aligned duplicate brand heading; align the primary brand to the left content edge. |
| 48 | container-edges | Optional improvement | Move portrait context into normal reading copy and a consistent figure header. |
| 49 | container-edges | Intentional design decision | The hero has two unequal columns by design. Every box need not span the complete container. |
| 50 | row-lines | Intentional design decision | Role and outcome are independent text blocks within a featured case-study layout, not edge-to-edge grid cells. |
| 51 | split-pair | False positive | The profile split already begins with its text heading; detection was confused by the full-tour hidden state. |
| 52 | split-pair | False positive | The experience split begins with text. No need to add a picture to satisfy a misread box heuristic. |
| 53 | text-only | Intentional design decision | A typographic closing invitation with a real email action suits this editorial studio; no stock image requirement. |
| 54 | heading-scale | Optional improvement | Use a consistent smaller section-heading scale on mobile; brand h1 remains larger. |
| 55 | contrast | High priority | Use graphite supporting text, remove busy global ground, and keep the quiet grid in the actual hero canvas. |
| 56 | contrast | High priority | Use graphite labels on the sand surface, preserving at least 4.5:1 after compositing. |
| 57 | text-contrast | False positive | Ancestor inverse surfaces were missed: active filter uses dark background and light text, contact email uses charcoal. Verify both computed surfaces. |
| 58 | text-contrast | False positive | The full-tour intermediate fade was sampled. Default non-hero content is settled; metadata now uses strong graphite/sand. |
| 59 | text-contrast | False positive | Another transitional opacity sample. Project headings now use solid ink and readable size. |
| 60 | text-contrast | High priority | Graphite reading text replaces the old muted gray; larger body and stable line height. |
| 61 | photo-upscale | High priority | Preserve native artwork aspect ratios, use contain for thumbnails, and provide adequate responsive sizes. |
| 62 | fold-action | High priority | Put both mobile actions before the portrait and verify they fit within every requested first viewport. |
| 63 | menu-toggle | False positive | Theme switch is an ordinary action, not an expandable menu. Keep its accurate accessible name; menu alone has aria-expanded. |
| 64 | container | False positive | The project uses .shell as its shared container; .wrap is a kit convention, not a browser requirement. |

No content is removed or hidden to reduce finding counts. False positives remain in the evidence; intentional departures are not claims of automated conformance. Original selectors and messages are preserved in the JSON files. Re-run findings are reported separately.
