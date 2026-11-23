# Live homepage build

The homepage now constructs its own server-rendered content in a full-viewport,
fixed SVG layer. No screenshot, miniature page, splash, or progress bar is used.
The previous preloader and scroll-driven GlobalAgentOverlay are no longer mounted;
their existing source files are preserved.

## Files

- `build-intro-loader.tsx`: first-visit/replay/skip controls and lazy import after two animation frames.
- `build-intro.tsx`: four cursor icons, labels, ripples, selection boxes, handles, guides and carets, portalled to the body.
- `use-build-intro.ts`: small lifecycle hook with current callbacks and complete teardown.
- `build-intro-session.ts`: one RAF clock, viewport measurements, parallel cursor lanes, automatic scrolling, reveal and finish.
- `build-intro-timeline.ts`: timing, responsive cursor count and curved quadratic paths.
- `build-characters.tsx`: server-rendered character markup; the typed parent has the full `aria-label`.
- `build-intro.css`: wireframe states, 48px blueprint grid, overlay and safe-area-aware controls. Colors use the existing light/dark theme variables.

`app/layout.tsx` imports the CSS and has a small pre-paint bootstrap. It checks
the existing `project-jerico-build-animation` preference, reduced motion and the
session key `project-jerico-live-build-v2` in independent storage try/catch blocks.
If the lazy engine never starts, a fifteen-second fallback shows the complete page.
An already requested lazy engine can still start after that fallback. Strict
Mode's effect replay is settled before starting the RAF clock. The revised key
shows the corrected intro once even if the earlier version had already run.
Without JavaScript the server-rendered page is visible. The existing hero Image's
`priority` preload remains in place; the engine is outside its request path.

## Exact markup attributes (already added)

`data-build` marks a task. `data-build-phase` assigns it to one of seven phases.
`data-build-order` only changes task order within a phase; stable document order
is used otherwise. Keep task containers independent, without nested build tasks.

| Existing markup | Attributes |
| --- | --- |
| Homepage `#top` | `data-build-page` |
| `.site-header` | `data-build="header" data-build-phase="hero" data-build-order="0"` |
| `.hero-kicker` | `data-build="eyebrow" data-build-phase="hero" data-build-order="1"` |
| `#hero-title` | `data-build="type" data-build-phase="hero" data-build-order="2" aria-label={activeIdentity.label}` |
| `.hero-title-controls` | `data-build="controls" data-build-phase="hero" data-build-order="3"` |
| `.hero-tags` | `data-build="tags" data-build-phase="hero" data-build-order="4"` |
| `.hero-intro` | `data-build="tagline" data-build-phase="hero" data-build-order="5"` |
| `.hero-index` | `data-build="cta" data-build-phase="hero" data-build-order="6"` |
| `.hero-index .pill-link` | `data-build-cta` (hover test, not a separate task) |
| `.hero-media` | `data-build="portrait" data-build-phase="hero" data-build-order="7"` |
| `.hero-media-caption` | `data-build="caption" data-build-phase="hero" data-build-order="8"` |
| `.hero-location` | `data-build="location" data-build-phase="hero" data-build-order="9"` |
| `.hero-brand-lockup` | `data-build="brand" data-build-phase="hero" data-build-order="10"` |
| `.hero-bottom-rail` | `data-build="rail" data-build-phase="hero" data-build-order="11"` |
| `#work .section-masthead` | `data-build="heading" data-build-phase="work"` |
| `.project-filters` | `data-build="filters" data-build-phase="work"` |
| `.project-card` 1–4 | `data-build="project" data-build-phase="work"` |
| `.project-card` 5–7 | `data-build="project" data-build-phase="work-more"` |
| `.about-statement` | `data-build="heading" data-build-phase="about"` |
| `.about-monogram` | `data-build="monogram" data-build-phase="about"` |
| `.about-lead` | `data-build="type" data-build-phase="about" aria-label={aboutLead}` |
| Other two `.about-copy p` | `data-build="copy" data-build-phase="about"` |
| `.about-meta-grid` | `data-build="facts" data-build-phase="about"` |
| `#expertise .section-masthead` | `data-build="heading" data-build-phase="capabilities"` |
| Four `.expertise-item` articles | `data-build="card" data-build-phase="capabilities"` |
| `.experience-title` | `data-build="heading" data-build-phase="experience"` |
| Two `.experience-entry` articles | `data-build="entry" data-build-phase="experience"` |
| `.experience-statement` | `data-build="note" data-build-phase="experience"` |
| `.contact-rail` | `data-build="heading" data-build-phase="contact"` |
| `#contact-heading` | `data-build="type" data-build-phase="contact" aria-label="LET'S BUILD SOMETHING USEFUL."` |
| `.contact-heading-wrap > svg` | `data-build="icon" data-build-phase="contact"` |
| `.contact-bottom > p` | `data-build="copy" data-build-phase="contact"` |
| `.contact-email` or its empty-state span | `data-build="email" data-build-phase="contact"` |
| `.socials` | `data-build="links" data-build-phase="contact"` |
| `.site-footer` | `data-build="footer" data-build-phase="contact"` |

Typed strings render through `<BuildCharacters text={text} />`. Every character
is an `aria-hidden` `<span data-build-char>`. Existing headline line and contact
outline selectors exclude these inline characters, preserving typography. The
parent's `aria-label` remains complete throughout typing. Offscreen tasks reveal
silently and still count toward completed tasks / total tasks.
The typed paragraph also retains a visually hidden source-text span because
paragraph labels are not consistently exposed by screen readers.

## Timing

Edit `BUILD_TIMING` in `build-intro-timeline.ts`. The slower default totals **24,000ms**:
300ms settle + seven (500ms scroll + 2,350ms build) phases + 650ms return + 1,000ms
blueprint fade + 1,100ms CTA hover test + 600ms READY + 400ms overlay fade.
`stagger: 90` offsets cursor lanes. Typed tasks receive 1.8 times the lane weight;
the lane budget stays fixed even with two cursors or longer text. Within each
task the proportions are 25% approach, 28% curved drag, 35% reveal/type, 12% exit.
Raise `build` for slower typing; each extra 100ms adds 700ms to the full run.

Portraits and project images keep their original colors as they reveal. A
page-wide grayscale filter is no longer applied. Completion also clears any
leftover inline page filter from an interrupted earlier version.

Skip and Escape complete immediately. Material viewport changes, page exit, unmount,
preference changes and reduced-motion changes release listeners, transient styles
and scroll/pointer locks. Unchanged resize events are ignored, and switching tabs
pauses/resumes the clock instead of silently completing the intro. The accessible
text is never made inert or aria-hidden.

Run pure timing checks with `node --test --test-isolation=none tests/build-intro-timeline.test.mjs`.
For browser checks, start the production server on port 3100, then run
`node tests/build-intro.browser.test.mjs`. This uses installed Chrome, temporary
isolated profiles, and no added dependencies; `CHROME_PATH` and `BUILD_TEST_URL`
override those defaults. Screenshots are saved in `output/build-intro-qa/`.
Run against the development server with `BUILD_TEST_URL=http://localhost:3001`
and `BUILD_TEST_DELAYED=1` to include a held-chunk startup regression check.
