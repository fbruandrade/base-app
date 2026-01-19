# Auth e RBAC

## Autenticação

- Configuração em `lib/auth.ts` via `better-auth`.
- Páginas de autenticação em `app/(auth)/`.

## Autorização (RBAC)

### Onde está a lógica

- `lib/authz.ts`:
  - `getEffectivePermissionKeys({ userId, acronymId? })`: calcula permissões efetivas combinando:
    - papéis globais (`globalTeamMember`)
    - papel direto em uma sigla (`acronymMembership`)
    - papéis por time da sigla (`acronymTeamMember`)

### Tela de administração de permissões

- UI: `app/(protected)/admin/permissions/`
- Server actions: `app/(protected)/admin/permissions/_actions/rbac-actions.ts`

### Mapeamento de grupos externos (Entra ID)

- Modelo Prisma: `ExternalGroup`.
- Campos importantes:
  - `provider`: use `entra_id`
  - `externalId`: **Object ID do grupo no Entra ID**
- Unicidade: `@@unique([provider, externalId])`
