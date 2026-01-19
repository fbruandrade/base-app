# Módulo: Admin / Permissões (RBAC)

## Rotas

- `app/(protected)/admin/permissions/page.tsx`

## Componentes

- `app/(protected)/admin/permissions/_components/rbac-manager.tsx`

## Funcionalidades

- CRUD de `roles` e `permissions`
- Associação de permissões a papéis
- Mapeamento de grupos externos (ex.: Entra ID) para papéis

## UX

- A aba ativa é persistida em `localStorage` (chave `admin.permissions.activeTab`) para não voltar para a primeira aba após salvar.
