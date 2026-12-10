# Live homepage construction

JERIQON constructs its actual server-rendered homepage. A fixed, pointer-transparent SVG draws cursor paths, outlines, resize handles and measurement guides over real element geometry. There is no separate loading page. The legacy preloader and construction modules remain in source, unmounted.

## Presets

- **Short (default):** 5,000ms, hero only, two desktop cursors / one below 700px. 0–600ms establishes the grid, 600–4,400ms builds real targets, and 4,400–5,000ms settles the finished page. No automatic page tour.
- **Full (explicit replay):** the retained 24,000ms seven-phase sequence: hero, work, work-more, about, capabilities, experience, contact. Four desktop / two mobile cursors. The original timing, curved paths, per-lane task weighting and page tour remain.
- **Off:** reduced motion, disabled preference, returning visits, hash deep links, and the explicit `/portfolio` career route bypass the opening. Career rendering omits the loader entirely.

The header is not a build target. Both hero actions remain visible; real navigation, touch, keyboard focus and Escape finish construction before the native action proceeds. Idle replay controls sit in normal document flow below the footer. During construction Skip animation is visible immediately, including before the dynamic engine loads.

## Ownership

- `build-intro-loader.tsx`: eligibility, preferences, short/full/skip controls and lazy engine loading.
- `build-intro.tsx`: pointer-transparent SVG portal and four available cursor actors.
- `use-build-intro.ts`: Strict Mode-safe lifecycle, late-load release guard and teardown.
- `build-intro-session.ts`: one RAF clock, geometry snapshots, short/full rendering and input/visibility cleanup.
- `build-intro-timeline.ts`: preset types, responsive counts, full timing, cursor colors and curve/lane math.
- `build-characters.tsx`: server-rendered characters with the complete accessible parent text.
- `build-intro.css`: real-element wireframes, theme-aware construction guides and controls.
- `components/portfolio-home.tsx`: shared homepage/career composition and build annotations.

`data-build` marks an independent task, `data-build-phase` assigns its phase, and `data-build-order` controls within-phase ordering. Avoid nesting tasks. Typed parents carry their complete accessible name; the profile paragraph also retains its visually hidden source text. Offscreen tasks complete silently. Image preloading remains independent of the engine.

## Visit and preference compatibility

Existing keys are preserved:

- `project-jerico-build-animation`: local on/off preference.
- `project-jerico-live-build-v2`: completed session marker.
- `project-jerico-theme`: light/dark preference.

`jeriqon-intro-seen-v1` adds a persistent completed/skipped visit marker. It does not opt motion in or override an existing off/reduced-motion preference. Storage operations are individually caught. Explicit replay remains available when motion is enabled.

The pre-paint bootstrap restores content after 6.5 seconds if startup is blocked. A late engine never restarts after release. No-JS content is visible. Tab visibility pauses elapsed animation time; material viewport changes, route exit, preference changes and unmount release all transient state. Short mode does not lock scrolling. Full replay releases on real input before continuing normal navigation.

## Verification

`node --test tests/build-intro-timeline.test.mjs tests/construction-timeline.test.mjs` checks the retained lane/curve scheduling and both duration/count contracts.

Start the production build on port 3100 and run `node tests/build-intro.browser.test.mjs output/jeriqon-v2-phase2/motion`. It covers both presets, image colors, timing, cleanup, off/reduced/seen/blocked-storage/no-JS states, filters, navigation, all seven cases, resume and print PDF. `BUILD_TEST_URL` and `CHROME_PATH` can override the defaults. `BUILD_TEST_PUBLIC_ONLY=1` isolates the public-flow checks.

The installed Playwright CLI runs `tests/phase2-layout.playwright.js` and `tests/phase2-accessibility.playwright.js` for the six requested widths, both themes, native touch/keyboard interactions, persistent visits across sessions and delayed-script release. The optional legacy `BUILD_TEST_DELAYED=1` interception is for development chunk naming; the CLI delayed-script check also covers production hashes.
