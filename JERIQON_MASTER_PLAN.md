# JERIQON V2 — development reference

## Status
Development initiated on the jeriqon-v2 branch. Preserve main and the current production site. The initial branding pass uses a provisional JQ mark; the final logo and wordmark require approval. No production deployment or backend provisioning is authorized by this first pass.

## Brand
JERIQON, independent design and digital studio by Jerico Ibalin. Proposed tagline: Creative by design. Intelligent by nature. Human-Centered Technical Editorial: warm, approachable, creative, with restrained engineering details.
Palette: Warm Ivory #F5F2EB; Soft Charcoal #262822; Muted Olive #879773; Graphite Green #414A40; Natural Sand #D5C8B5; Electric Lime #DDF99B (sparingly). Proposed typography: Space Grotesk, Manrope, IBM Plex Mono; optional Instrument Serif. Final typography and logo remain open. Maintain light/dark themes and mobile layouts.

## Motion
Preferred direction: Architectural Wireframe Motion. Actual homepage assembles from component outlines, grid, measurement guides and multiple designer cursors, then transitions to polished content. Reuse existing build-intro/construction modules and pointer interactions. Intro skippable, proposed 4–6s first visit; short/off for returning users and career mode; respect reduced-motion preferences and keyboard/touch accessibility. Preserve ordinary navigation and no-JS fallback. Future admin motion presets and per-effect switches. Case studies may include wireframe-to-design comparisons, responsive transformation and exploded layers.

## Ecosystem
One modular Next.js application. Public Studio, Portfolio, Hybrid modes; private JERIQON OS; permanent /portfolio career route proposed; /resume; future Labs, Career, Space client portal. Website mode selected by admin, not inferred visitor identity. Each mode has independent branding copy, navigation, section visibility/order, CTAs and motion settings. Draft/preview/publish/rollback. Public access only to published authorized content.

## First release
Preserve existing projects, professional experience, case studies, résumé, contact routes, theme, project filtering and useful animations. Rebrand and redesign public site, build secure admin CMS for projects, experience, profile, skills, education, certifications, services, media, CV and settings. Website mode controller, preview/publish/history, inquiry CRM, visitor analytics, privacy-aware aggregates and optional email notifications. Anonymous visitor metrics are not identity evidence. No invented portfolio claims or confidential employer/client data.

## Backend
Preferred Supabase Free: Postgres, Auth, Storage, RLS. Google Sheets optional for exports/reporting. Verify actual current limits, costs, commercial hosting terms and inactivity pausing. Keep public published snapshot independently available where practical; secure server-side credentials; validate input; authorization on each private operation; backup and rollback. Do not provision accounts or paid services before approval. Existing Next.js/React/TypeScript/pnpm stack; use existing CSS rather than forcing new libraries. Verify compatibility before adding dependencies.

## Later scope
Role-specific developer, ERP/inventory and automation portfolios/CVs; career application tracking; client portal, projects, revisions, approvals, files, quotations, invoices, payments, expenses and digital products. Keep these modular and defer until core is working.

## Roadmap
1. Audit existing repo, branch safety, provisional branding and design system.
2. Approve final logo, typography, public redesign and wireframe motion.
3. Establish database/auth/storage and data access layer.
4. Admin CMS, mode switching, visibility, preview and publishing.
5. Analytics and inquiry management.
6. Career features.
7. Client/business management, portal and products.
8. Test and optimize throughout; production deployment only after review.

## Verification
Run pnpm install --frozen-lockfile, pnpm typecheck, pnpm build and existing timeline/browser tests locally. Verify mobile, reduced motion, theme, project filters, navigation, resume and keyboard access. The initial remote-only branding pass is not build-tested. Keep legacy component names and local/session storage keys temporarily to avoid breaking integrations/preferences. Refresh social preview and other legacy brand assets during final logo phase.
