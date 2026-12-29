-- AlterTable
ALTER TABLE "AdmissionApplication" ADD COLUMN     "submissionKey" TEXT,
ADD COLUMN     "submittedById" TEXT;

-- CreateTable
CREATE TABLE "ParentLinkRequest" (
    "id" TEXT NOT NULL,
    "parentId" TEXT NOT NULL,
    "admissionNo" TEXT NOT NULL,
    "studentName" TEXT NOT NULL,
    "status" "ParentStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),
    "reviewedBy" TEXT,

    CONSTRAINT "ParentLinkRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsiteMedia" (
    "id" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "alt" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "uploadedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WebsiteMedia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsiteRevision" (
    "id" TEXT NOT NULL,
    "section" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "titleRw" TEXT NOT NULL,
    "bodyRw" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "visible" BOOLEAN NOT NULL,
    "mediaId" TEXT,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "publishedBy" TEXT,
    "publishedAt" TIMESTAMP(3),

    CONSTRAINT "WebsiteRevision_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ParentLinkRequest_parentId_admissionNo_key" ON "ParentLinkRequest"("parentId", "admissionNo");

-- CreateIndex
CREATE INDEX "WebsiteRevision_section_publishedAt_idx" ON "WebsiteRevision"("section", "publishedAt");

-- CreateIndex
CREATE INDEX "WebsiteRevision_mediaId_idx" ON "WebsiteRevision"("mediaId");

-- CreateIndex
CREATE UNIQUE INDEX "AdmissionApplication_submissionKey_key" ON "AdmissionApplication"("submissionKey");

-- CreateIndex
CREATE INDEX "AdmissionApplication_submittedById_idx" ON "AdmissionApplication"("submittedById");

-- AddForeignKey
ALTER TABLE "AdmissionApplication" ADD CONSTRAINT "AdmissionApplication_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParentLinkRequest" ADD CONSTRAINT "ParentLinkRequest_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Parent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebsiteRevision" ADD CONSTRAINT "WebsiteRevision_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "WebsiteMedia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

INSERT INTO "Permission" ("id","code","description","updatedAt")
VALUES ('website.manage','website.content.manage','Manage website drafts and images',NOW()),
       ('website.publish','website.content.publish','Publish website revisions',NOW())
ON CONFLICT ("code") DO NOTHING;

INSERT INTO "SchoolRolePermission" ("schoolRoleId","permissionId","scopeMode","updatedAt")
SELECT r.id,p.id,'SCHOOL',NOW() FROM "SchoolRole" r CROSS JOIN "Permission" p
WHERE r.code IN ('SYSTEM_ADMIN','HEAD_TEACHER') AND p.code IN ('website.content.manage','website.content.publish')
ON CONFLICT DO NOTHING;
