"use client"

import * as React from "react";
import { getMyAcronyms, getMyPermissions } from "@/app/(protected)/_actions/authz-actions";

type AcronymLite = {
  id: string;
  code: string;
  name: string;
  roleKey: string;
  roleName: string;
};

type PermissionsPayload = {
  global: string[];
  byAcronym?: Record<string, string[]>;
};

export function useAuthz(acronymId?: string) {
  const [loading, setLoading] = React.useState(true);
  const [acronyms, setAcronyms] = React.useState<AcronymLite[]>([]);
  const [permissions, setPermissions] = React.useState<PermissionsPayload | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const effectivePermissions = React.useMemo(() => {
    const set = new Set<string>();

    for (const p of permissions?.global ?? []) set.add(p);
    if (acronymId) {
      for (const p of permissions?.byAcronym?.[acronymId] ?? []) set.add(p);
    }

    return set;
  }, [permissions, acronymId]);

  const has = React.useCallback(
    (permissionKey: string) => effectivePermissions.has(permissionKey),
    [effectivePermissions]
  );

  const refresh = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [a, p] = await Promise.all([
        getMyAcronyms(),
        getMyPermissions(acronymId ?? null),
      ]);
      setAcronyms(a);
      setPermissions(p);
    } catch (e: any) {
      setError(e?.message || "Falha ao carregar permissões");
    } finally {
      setLoading(false);
    }
  }, [acronymId]);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    loading,
    error,
    acronyms,
    permissions,
    effectivePermissions: [...effectivePermissions].sort(),
    has,
    refresh,
  };
}
