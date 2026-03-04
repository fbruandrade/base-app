-- Add role column before backfilling
ALTER TABLE "acronym_membership" ADD COLUMN IF NOT EXISTS "role" TEXT NOT NULL DEFAULT 'developer';

-- Backfill acronym role from legacy roleId and remove legacy column
UPDATE "acronym_membership" m
SET "role" = r."key"
FROM "role" r
WHERE m."roleId" IS NOT NULL
  AND m."roleId" = r."id";

UPDATE "acronym_membership"
SET "role" = 'developer'
WHERE "role" IS NULL OR "role" = '';

ALTER TABLE "acronym_membership"
  DROP CONSTRAINT IF EXISTS "acronym_membership_roleId_fkey";

DROP INDEX IF EXISTS "acronym_membership_roleId_idx";

ALTER TABLE "acronym_membership"
  DROP COLUMN IF EXISTS "roleId";
