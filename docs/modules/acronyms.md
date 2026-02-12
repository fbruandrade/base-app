# Módulo: Siglas (Acronyms)

O módulo de Siglas é a base organizacional do IDP, representando sistemas ou áreas de negócio.

## Funcionalidades

- **Gerenciamento de Siglas**: CRUD completo para siglas, incluindo informações de negócio (Impacto, Status, Organização, etc.).
- **Times e Membros**: Gerenciamento de quem faz parte da sigla e quais papéis desempenham.
- **Hierarquia de Permissões**: Definição de papéis via RBAC (developer, tech_lead, etc.) dentro do contexto da sigla.
- **Convites**: Fluxo para convidar novos usuários para uma sigla via e-mail.
- **Equipes Legadas**: Suporte a equipes de sustentabilidade e projeto (informacional).

## Estrutura de Rotas

- `app/(protected)/acronym/page.tsx`: Gestão centralizada (Listagem e CRUD via Modal).
- `app/(protected)/acronym/[code]/page.tsx`: Visão detalhada da sigla, seus times e aplicações associadas.

## Componentes Principais

- `AcronymManager`: Lista e formulário de sigla (incluindo as equipes legadas).
- `AcronymDetailView`: Painel detalhado da sigla.
- `AcronymTeamsManager`: Interface para gerenciar times internos e seus membros.
- `MembershipManager`: Gestão de membros diretos da sigla.

## Server Actions

As ações estão distribuídas para melhor organização:
- `app/(protected)/acronym/_actions/acronym-actions.ts`: CRUD da entidade Sigla.
- `app/(protected)/acronym/_actions/team-actions.ts`: Gerenciamento de times (`AcronymTeam`).
- `app/(protected)/acronym/_actions/membership-actions.ts`: Gerenciamento de membros (`AcronymMembership`).

## Regras de Autorização (RBAC)

- **Administradores**: Acesso total para criar, editar e excluir qualquer sigla.
- **Membros**:
    - `acronym.edit`: Permite alterar os dados da sigla.
    - `acronym.team.manage`: Permite gerenciar times e membros.
    - `acronym.projects.create`: Permite criar novos projetos vinculados à sigla.
