-- Standardize legacy user role key to standard_user.
BEGIN;

UPDATE "user"
SET "role" = 'standard_user'
WHERE "role" = 'user';

DO $$
DECLARE
  legacy_id TEXT;
  standard_id TEXT;
BEGIN
  SELECT "id" INTO legacy_id FROM "role" WHERE "key" = 'user' LIMIT 1;
  SELECT "id" INTO standard_id FROM "role" WHERE "key" = 'standard_user' LIMIT 1;

  IF legacy_id IS NOT NULL AND standard_id IS NULL THEN
    UPDATE "role"
    SET "key" = 'standard_user'
    WHERE "id" = legacy_id;
  ELSIF legacy_id IS NOT NULL AND standard_id IS NOT NULL THEN
    DELETE FROM "role_permission" rp
    USING "role_permission" rp_standard
    WHERE rp."roleId" = legacy_id
      AND rp_standard."roleId" = standard_id
      AND rp."permissionId" = rp_standard."permissionId";

    UPDATE "role_permission"
    SET "roleId" = standard_id
    WHERE "roleId" = legacy_id;

    DELETE FROM "external_group_mapping" gm
    USING "external_group_mapping" gm_standard
    WHERE gm."roleId" = legacy_id
      AND gm_standard."roleId" = standard_id
      AND gm."groupId" = gm_standard."groupId"
      AND COALESCE(gm."acronymId", '') = COALESCE(gm_standard."acronymId", '');

    UPDATE "external_group_mapping"
    SET "roleId" = standard_id
    WHERE "roleId" = legacy_id;

    UPDATE "global_team_member"
    SET "roleId" = standard_id
    WHERE "roleId" = legacy_id;

    UPDATE "acronym_team_member"
    SET "roleId" = standard_id
    WHERE "roleId" = legacy_id;

    DELETE FROM "role" WHERE "id" = legacy_id;
  END IF;
END $$;

COMMIT;
