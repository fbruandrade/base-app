# Modelo de dados (Prisma) — visão geral

Este documento descreve apenas as entidades principais para entendimento rápido.
Consulte o schema completo em `prisma/schema.prisma`.

## Entidades relevantes (alto nível)

- **Usuários / Sessões**
  - `User` (inclui `authzVersion`)

- **RBAC**
  - `Role`
  - `Permission`
  - `RolePermission`
  - `ExternalGroup` (mapeamento com provedor externo, ex.: `entra_id`)
  - `ExternalGroupRole` / relações de mapeamento
  - `AuthzMeta` (controle de versão global do RBAC)

- **Domínio (negócio)**
  - `Acronym` e relacionamentos de membership/time
  ~~`Application`, `Environment` (base para evoluir a jornada de criação/deploy)~~
