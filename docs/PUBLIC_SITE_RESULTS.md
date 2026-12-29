# Public site implementation review

The feature branch is feature/public-website-cms-parent-ux, based on production/hostafrica-deployment. See [the initial audit](PUBLIC_SITE_AUDIT.md) and [changed file inventory](PUBLIC_SITE_FILES.md). This is a local review build. Nothing was merged, pushed or deployed.

## Guest and parent experience

- The shared header gives guests direct access to admissions, sign in, careers, parent services, public announcements and directions. The home page retains the crest, original assets, app installation, school updates and stakeholder links. Temporary school artwork has smaller WebP derivatives. The hero has a separate phone version. The native mobile menu supports Escape and focus return.
- /careers compares seven existing catalogue entries. /programmes/[slug] retains skills, projects, careers and further study. Published editorial fields can override the main summary, cover, gallery, overview, skills, careers and study lists. They can add information on admissions, facilities, entrepreneurship and modules for levels 3–5. Changes do not write to Department, Class, Subject or assessment records.
- /auth/signup uses four fields and a shared sign-in. The first word becomes firstName and the rest becomes lastName. The parent can correct these in the profile. Local phone validation accepts 072, 073, 078 and 079 with exactly ten digits. The required legacy email column uses a random reserved @phone.invalid value for phone-only accounts. These values cannot sign in or request a reset. The school should review any remaining administrative views that export email fields. Email password reset remains available. No phone ownership verification or SMS recovery was introduced.
- /auth/pending-approval and /parent/dashboard accept multiple separate child requests. No public student search results are returned. Only staff with the existing admin portal authorization can approve or reject. They must check identity, guardianship and the requested admission number against school records independently. An approved parent and an unlinked student are required. A pending request never grants access. Existing legacy matches awaiting review still use the previous approval workflow.
- /admissions validates the existing fields, displays a review summary, sends the two required documents and returns a stronger random reference. A unique submission key protects retries in the same form instance. A fresh application can still duplicate a prior one. /track posts the reference and guardian email. Only status is returned. The legacy GET remains for compatibility. Avoid putting identifiers into URLs in new clients. Signed-in parent submissions appear in /admissions/mine. Guest and historical records are never implicitly assigned by email. The parent dashboard lists only linked children, applications, announcements and existing services. Pending parents can use tracking.
- Staff registration remains protected. Teacher welcome mail now contains a one-time link instead of a temporary password. Password redemption checks expiry and unused state atomically with the password change. Existing administrator-provisioned credentials and non-teacher role workflows were not redesigned.

## Website management

Use Website management under /admin/website or /teacher/website. The backend requires an active user with an active SYSTEM_ADMIN or HEAD_TEACHER school-wide grant. website.content.manage controls editing and media. Publishing requires website.content.publish too. No permissions derive from job titles. Existing announcements retain their own checks.

1. Pick a section and load a revision or enter new text. Use the English and Kinyarwanda fields, order, optional internal destination and label. Only predefined section names and internal destinations are accepted. The editor renders text without raw HTML.
2. Open the media library, choose a saved asset or upload a JPEG, PNG or WebP. Confirm consent, supply alternative text, category, source and description. The upload limit is 8 MB and 24 megapixels, with at least 160 pixels on each side. Sharp decodes, auto-orients, resizes to fit 1800 by 1400 and re-encodes WebP without EXIF. No student ID directory is scanned.
3. Review the preview, save a draft and confirm publication. Each save creates an immutable revision with author and creation time. Publication records the publisher and time. Loading a previous revision and saving a new draft supports rollback. Clear visibility and publish to archive. The latest published revision wins. A failed save leaves the current publication intact. Private previews require permission. Public image delivery requires a currently published reference. No destructive deletion operation is exposed.
4. Published content is read on the public pages through /api/backend/website/published. Publication invalidates the editing client's query cache. Other open clients poll every minute. Hard refresh fetches the new publication. Archiving a static override restores its fallback. Dynamic home sections sort by position inside a fixed layout. Essential links remain independent.

Image bytes persist in a dedicated PostgreSQL table following the existing binary storage approach. No paid services or new environment variables were added. Include this table in database backups and monitor growth. Thumbnails, cropping, metadata editing, explicit media deletion, import of existing art into the picker and image variants for each CMS upload remain future work. The picker shows live usage, not every historical reference. The school must retain evidence of consent independently.

## Database and integration

Migration 20261229000100_website_parent adds WebsiteMedia, WebsiteRevision, ParentLinkRequest, and nullable AdmissionApplication.submittedById and submissionKey fields, indexes, foreign keys and grants. It does not delete rows or infer historical ownership. Existing school roles receive the new grants where present. On an empty database the existing seedRbac routine provisions roles and grants. All 17 migrations including the existing local persistent uploads migration applied to a new loopback PostgreSQL cluster. No production database was accessed.

The working directory contained extensive deployment and media changes before this phase. These remain separate from the feature commits. The tests cover the integrated working tree. In particular the owner check in backend/src/app.controller.ts, authenticated forwarding in frontend/src/app/uploads/[...path]/route.ts and invitation assertions in backend/test/auth-workflow.integration.ts are integrated into previously uncommitted files. Review and include those files together with the existing storage, migration, proxy and deployment changes before any release. A checkout of the feature commits alone is not the tested deployment. Do not serve private upload folders directly through a web server. Check old CDN caches and existing public image collections for consent before release.

## Evidence

| Local check | Result |
| --- | --- |
| Nest and Next production builds | Passed, 65 Next static generation entries |
| Backend and frontend TypeScript | Passed |
| Frontend node tests | 13 passed |
| Auth integration | 69 HTTP checks and token, invitation, login and assignment assertions passed |
| Website and family integration | 47 HTTP checks passed, including guest denial, parent denial, headteacher publish, invalid images, metadata removal, replacement, archive, multiple children, admission isolation and retry |
| Other backend suites | Audit, public updates, message media, nine RBAC suites and both migration safety checks passed |
| Frontend ESLint | No errors and six warnings |
| Browser | Chromium, 320, 375 and 1280 CSS pixels, no horizontal overflow on home, careers, software development, signup, admissions and tracking |
| Parent browser flow | Phone signup, pending approval and submission of a child request succeeded with synthetic data |
| Accessibility | axe WCAG A/AA subset on six pages at 375 px reported zero violations after increasing gallery targets. Menu Escape and Kinyarwanda home heading verified at 320 px |
| Lighthouse mobile | Local production homepage, performance 91, accessibility 100, LCP 3.2 s and CLS 0. The initial redesigned page using the original PNGs scored 69 for performance. This is a lab sample, not production field data |

Local browser evidence is under output with before and after prefixes and widths 320, 375 and 1280. The baseline used an empty public feed fixture. The final screenshots used the local API. No private account screenshots are included.

## Local reproduction

Use Node 24, the existing project dependency lockfiles and an empty disposable PostgreSQL database. Configure DATABASE_URL for that database only. Set JWT_SECRET to the same fresh local value for both services, keep SEED_ADMIN_RESET_PASSWORD=false, use a local mail sink, set FRONTEND_URL and CORS_ORIGIN to your local frontend origin and API_URL to your local Nest /api endpoint. Do not reuse production environment files or credentials.

1. In backend run npm ci, npm run prisma:generate, npm run migrate:deploy and npm run build. Only run migrations against a verified disposable database. Set PORT to 4961 and run npm run start:prod in the integrated workspace or node dist/src/main.js. Bind local test services to loopback.
2. The fixture test deliberately requires DATABASE_URL=postgresql://site_review@127.0.0.1:54961/postgres and the matching local API at 127.0.0.1 port 4961. It adds synthetic records and reconciles test roles. Never point it at a shared database. Run node test/website-local.cjs. Run npm run test:auth, npm run test:audit, npm run test:public-updates and npm run test:message-media separately.
3. In frontend run npm ci, npm run lint, node --test test/*.test.cjs, npx tsc --noEmit and npm run build. For interactive development use npm run dev with the local API URL. For the production layout copy public and .next/static into the corresponding locations under .next/standalone and run node .next/standalone/server.js with HOSTNAME=127.0.0.1 and PORT=4960. WebP derivatives are checked in. Run node scripts/optimize-public.mjs only when refreshing the bundled artwork.
4. Compare a guest window with the authenticated editor while testing a new draft, a replacement and an archive. Test role revocation, double submission, phone login and multiple child requests with synthetic records. The API integration suite used the real Nest modules with validation on loopback. A live mail provider, full CMS browser walkthrough, physical phones, production proxy, screen reader and restore from remote backups were not tested.

## Sources and unresolved decisions

[Green Hills Academy](https://greenhillsacademy.rw/) informed navigation and information hierarchy. No photographs, branding or code were imported. [NESA accreditation list hosted by RTB](https://www.rtb.gov.rw/fileadmin/user_upload/RTB/Publications/LIST_OF_TSSs_WITH_THEIR_REACREDITED_TRADES.pdf#page=14) lists BTR Rwamiko under Nyaruguru. [The 2024–25 list](https://www.rtb.gov.rw/fileadmin/user_upload/RTB/Publications/LIST_OF_REACREDITTED_AND_NON_REACREDITED_TSS_AND_VTC__2024-2025.pdf#page=61) spells a relevant entry TWAMIKO. Historical references differ and cannot establish current intake. The public catalogue, seed and official documents need school reconciliation, especially SWD/SOD, ETE/ETT, BDC/BCN, CSA and accounting. The [RTB learning portal](https://elearning.rtb.gov.rw/) was inaccessible for curriculum verification. Obtain approved current levels, modules, version dates, admissions and fees before publication.

No fabricated statistics, school contacts, testimonials, fees or calendar were added. The editor has slots for verified information. Full bilingual coverage of older pages, editing every fixed section, structured academic calendar, payment information, published marks, attendance and phone-only recovery remain incomplete. Translations use the existing phrase dictionary plus bilingual editorial fields. Review both languages with school staff. Next academic work should begin with versioned curriculum evidence, school-year and class assignment boundaries, department permissions, a separate class-master role, approval states and audit trails before changing any mark calculations.

