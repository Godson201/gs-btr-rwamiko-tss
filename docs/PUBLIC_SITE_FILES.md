# Public site file inventory

## Feature branch

- `backend/package-lock.json`
- `backend/package.json`
- `backend/prisma/migrations/20261229000100_website_parent/migration.sql`
- `backend/prisma/schema.prisma`
- `backend/src/app.module.ts`
- `backend/src/modules/admissions/admissions.controller.ts`
- `backend/src/modules/admissions/admissions.service.ts`
- `backend/src/modules/admissions/dto/create-admission.dto.ts`
- `backend/src/modules/auth/auth.controller.ts`
- `backend/src/modules/auth/auth.service.ts`
- `backend/src/modules/auth/dto/register-parent.dto.ts`
- `backend/src/modules/mail/mail.service.ts`
- `backend/src/modules/parents/parents.controller.ts`
- `backend/src/modules/parents/parents.service.ts`
- `backend/src/modules/rbac/default-role-permissions.ts`
- `backend/src/modules/rbac/permission.catalog.ts`
- `backend/src/modules/teachers/teachers.service.ts`
- `backend/src/modules/users/users.service.ts`
- `backend/src/modules/website/website.controller.ts`
- `backend/test/website-local.cjs`
- `docs/PUBLIC_SITE_AUDIT.md`
- `docs/PUBLIC_SITE_FILES.md`
- `docs/PUBLIC_SITE_RESULTS.md`
- `frontend/public/web-art/accounting-class.webp`
- `frontend/public/web-art/accounting-students-v2.webp`
- `frontend/public/web-art/building-construction-setting-out-v2.webp`
- `frontend/public/web-art/building-construction-students-v2.webp`
- `frontend/public/web-art/campus-mobile.webp`
- `frontend/public/web-art/computer-systems-practical-v2.webp`
- `frontend/public/web-art/computer-systems-students-v2.webp`
- `frontend/public/web-art/computing-lab.webp`
- `frontend/public/web-art/construction-electrical-workshop.webp`
- `frontend/public/web-art/elt-domestic-wiring-v2.webp`
- `frontend/public/web-art/elt-motor-control-v2.webp`
- `frontend/public/web-art/elt-student-workshop-v2.webp`
- `frontend/public/web-art/network-electronics-lab.webp`
- `frontend/public/web-art/nit-network-rack-v2.webp`
- `frontend/public/web-art/nit-structured-cabling-v2.webp`
- `frontend/public/web-art/nit-wireless-testing-v2.webp`
- `frontend/public/web-art/school-campus-uniform-v3.webp`
- `frontend/public/web-art/school-logo.webp`
- `frontend/public/web-art/software-development-students-v2.webp`
- `frontend/scripts/optimize-public.mjs`
- `frontend/src/app/admin/layout.tsx`
- `frontend/src/app/admin/parent-approvals/page.tsx`
- `frontend/src/app/admin/website/page.tsx`
- `frontend/src/app/admissions/page.tsx`
- `frontend/src/app/api/auth/register-parent/route.ts`
- `frontend/src/app/api/backend/[...path]/route.ts`
- `frontend/src/app/auth/forgot-password/page.tsx`
- `frontend/src/app/auth/pending-approval/page.tsx`
- `frontend/src/app/auth/signup/page.tsx`
- `frontend/src/app/careers/page.tsx`
- `frontend/src/app/globals.css`
- `frontend/src/app/our-story/page.tsx`
- `frontend/src/app/page.tsx`
- `frontend/src/app/parent/dashboard/page.tsx`
- `frontend/src/app/programmes/[slug]/page.tsx`
- `frontend/src/app/programmes/page.tsx`
- `frontend/src/app/teacher/layout.tsx`
- `frontend/src/app/teacher/website/page.tsx`
- `frontend/src/app/track/page.tsx`
- `frontend/src/components/auth/auth-showcase-panel.tsx`
- `frontend/src/components/public/programme-gallery.tsx`
- `frontend/src/components/public/public-footer.tsx`
- `frontend/src/components/public/public-header.tsx`
- `frontend/src/components/public/trade-detail.tsx`
- `frontend/src/components/public/website-content.tsx`
- `frontend/src/components/shared/child-requests.tsx`
- `frontend/src/components/shared/language-switcher.tsx`
- `frontend/src/components/shared/profile-form.tsx`
- `frontend/src/components/shared/user-avatar.tsx`
- `frontend/src/components/shared/website-editor.tsx`
- `frontend/src/contexts/auth-context.tsx`
- `frontend/src/contexts/language-context.tsx`
- `frontend/src/lib/programmes.ts`
- `frontend/test/auth-readiness.test.cjs`

## Integrated changes in existing worktree files

- `backend/src/app.controller.ts` checks ownership before loading an avatar.
- `frontend/src/app/uploads/[...path]/route.ts` forwards the session for authorized avatar downloads.
- `backend/test/auth-workflow.integration.ts` includes phone registration and one-time invitation checks.

## Local screenshots

- [after1280](../output/after1280.png)
- [after320](../output/after320.png)
- [after375](../output/after375.png)
- [before1280](../output/before1280.png)
- [before320](../output/before320.png)
- [before375](../output/before375.png)
