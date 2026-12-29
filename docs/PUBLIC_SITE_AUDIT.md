# Public site review and implementation plan

Baseline is production/hostafrica-deployment with local deployment, storage, authentication and admissions edits carried forward. No production environment or live student records inspected.

## Architecture and boundaries
- Next.js App Router, React, Tailwind, shared UI controls, TanStack Query and an English/Kinyarwanda phrase dictionary. Browser sessions use the Next API proxy and an HTTP-only cookie. NestJS rechecks active users, portal access and selected granular permissions. Prisma targets PostgreSQL.
- Portal roles are SUPER_ADMIN, ADMIN, TEACHER, STUDENT and PARENT. The school-role catalog adds SYSTEM_ADMIN, HEAD_TEACHER, DOS, DOD, HOD, TEACHER, CLASS_TEACHER, PATRON, MATRON, DEPUTY_HEAD_TEACHER, EXAMINATION_OFFICER, GUIDANCE_COUNSELLOR, INTERNSHIP_COORDINATOR, WORKSHOP_TECHNICIAN, LAB_TECHNICIAN, STOREKEEPER, LIBRARIAN, ACCOUNTANT, BURSAR, REGISTRAR, SECRETARY and INNOVATION_HUB_COORDINATOR. See permission.catalog.ts and default-role-permissions.ts for permission scopes. Active database assignments take precedence over job titles.
- Home duplicates PublicHeader. /our-story, /student-life, /programmes and /programmes/[slug] already exist. Logo and temporary campus, workshop and trade art are in frontend/public. The animated marquee, large images and inconsistent mobile navigation impede quick access. Preserve /install, directions, stakeholder links and public/school-updates.
- Announcement publication, attachments and SystemSetting category visibility exist. There is no general website draft editor. StoredUpload already persists admission documents and avatars as bytes with a legacy disk fallback. Keep public media separate, strip metadata, authorize previews and deliver only published assets.
- /auth/register is admin guarded. Teacher creation also generates a temporary password and a reset link. Tokens use 32 random bytes, stored hashes, one-hour expiry and usedAt. Review concurrent consumption and avoid emailing passwords. No public staff onboarding.
- /auth/signup has four fields. Pending approval and /users/me support profile editing. Parent has many students via Student.parentId but only one pending match. Public lookup discloses student name and class. Replace with blind requests and school review. Restrict child output to approved parents and necessary fields.
- /admissions accepts PDF and JPG. Tracking uses a short number and guardian email and returns names and internal notes. Minimize responses, strengthen references and avoid duplicate submissions. Admin manages decisions. Parent dashboard lists children and posts. Teacher tools include browser drafts. No public fees, authoritative calendar or parent results workflow verified.
- Public catalogue includes CSA, SWD, NIT, ELT, ETE, BDC and ACC. Seed differs for SOD, ETT and BCN. Seed is not live enrolment evidence. RTB access unavailable. Do not rename departments or assert module versions, intake, fees or cutoffs.

## Sequence
1. Consolidate navigation and parent-first landing page, label illustrations, retain school services and capture responsive baselines.
2. Isolate editorial data from academic models. Use existing role checks, private drafts, validated plain text, immutable uploads, publication snapshots and safe rollback. Seek approval before significant schema changes.
3. Reduce disclosures, add admission review and tracking, improve parent tasks and translation. Keep children linked only by authorized school decisions.
4. Link existing programme pages to career exploration. Request signed-off curriculum versions and intake data before publishing official claims.
5. Exercise local isolated workflows, authorization, builds, lint, keyboard and narrow-screen layouts. No merge, deployment or production writes. Future academic phase should verify curriculum versions, assignment scope, class-master responsibility and results approval independently.
