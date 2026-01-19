# Arquitetura (alto nível)

## Stack

- `Next.js` (App Router)
- `React`
- `Prisma` + `PostgreSQL`
- `better-auth` (plugins: `admin`, `twoFactor`)

## Estrutura de pastas

- `app/`
  - `(public)/` páginas públicas
  - `(auth)/` páginas de autenticação (signin/signup/2FA/reset)
  - `(protected)/` área autenticada (dashboard, siglas, admin, etc.)
  - `api/` endpoints (quando houver)
- `lib/`
  - `auth.ts` — configuração do Better Auth
  - `authz.ts` — funções de autorização/RBAC (versões, permissões efetivas)
  - `prisma.ts` — client Prisma
- `prisma/` — schema e seeds
- `components/` — componentes compartilhados
- `scripts/` — scripts utilitários

## Padrões usados

- Server Actions em `app/**/_actions/*.ts` para operações no banco.
- Revalidação (`revalidatePath`) após mutações para atualizar telas.
