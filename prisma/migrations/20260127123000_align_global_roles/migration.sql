-- Align global role key from platform_admin to admin and update user roles.
BEGIN;

UPDATE "user"
SET "role" = 'admin'
WHERE "role" = 'platform_admin';

DO $$
DECLARE
  platform_id TEXT;
  admin_id TEXT;
BEGIN
  SELECT "id" INTO platform_id FROM "role" WHERE "key" = 'platform_admin' LIMIT 1;
  SELECT "id" INTO admin_id FROM "role" WHERE "key" = 'admin' LIMIT 1;

  IF platform_id IS NOT NULL AND admin_id IS NULL THEN
    UPDATE "role"
    SET "key" = 'admin', "name" = 'Administrador'
    WHERE "id" = platform_id;
  ELSIF platform_id IS NOT NULL AND admin_id IS NOT NULL THEN
    DELETE FROM "role_permission" rp
    USING "role_permission" rp_admin
    WHERE rp."roleId" = platform_id
      AND rp_admin."roleId" = admin_id
      AND rp."permissionId" = rp_admin."permissionId";

    UPDATE "role_permission"
    SET "roleId" = admin_id
    WHERE "roleId" = platform_id;

    DELETE FROM "external_group_mapping" gm
    USING "external_group_mapping" gm_admin
    WHERE gm."roleId" = platform_id
      AND gm_admin."roleId" = admin_id
      AND gm."groupId" = gm_admin."groupId"
      AND COALESCE(gm."acronymId", '') = COALESCE(gm_admin."acronymId", '');

    UPDATE "external_group_mapping"
    SET "roleId" = admin_id
    WHERE "roleId" = platform_id;

    UPDATE "global_team_member"
    SET "roleId" = admin_id
    WHERE "roleId" = platform_id;

    UPDATE "acronym_team_member"
    SET "roleId" = admin_id
    WHERE "roleId" = platform_id;

    DELETE FROM "role" WHERE "id" = platform_id;
  END IF;
END $$;

COMMIT;
