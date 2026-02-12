# Módulo: Aplicações

Este módulo gerencia o catálogo de aplicações do IDP, permitindo a criação, edição e exclusão de softwares implantáveis.

## Funcionalidades

- **Catálogo de Aplicações**: Visualização centralizada de todas as aplicações às quais o usuário tem acesso.
- **Filtros Avançados**: Busca por nome/slug e filtragem por Sigla e Projeto.
- **Gerenciamento de Ambientes**: Configuração de detalhes de infraestrutura (TI, HML, PROD, etc.) para cada aplicação.
- **Controle de Visibilidade**: Definição de visibilidade `INTERNAL` (visível para todos) ou `PRIVATE` (visível apenas para membros da Sigla).
- **Integração com APIs**: Exibição da quantidade de APIs e tipos de exposição vinculados a cada aplicação.

## Estrutura de Rotas

- `app/(protected)/applications/page.tsx`: Catálogo (listagem).
- `app/(protected)/applications/new/page.tsx`: Formulário de criação.
- `app/(protected)/applications/[id]/edit/page.tsx`: Formulário de edição.

## Componentes Principais

- `ApplicationCatalog`: Componente de listagem com suporte a paginação e filtros.
- `ApplicationForm`: Formulário unificado para criação/edição, utilizando `react-hook-form` e `zod`.
- `ApplicationEnvironment`: Sub-componente dentro do formulário para gerenciar a lista dinâmica de ambientes.

## Server Actions

As ações estão localizadas em `app/(protected)/applications/_actions/application-actions.ts`:
- `listApplications`: Retorna a lista filtrada respeitando as permissões de visibilidade.
- `createApplication`: Cria uma nova aplicação e seus ambientes.
- `updateApplication`: Atualiza dados básicos e sincroniza a lista de ambientes.
- `deleteApplication`: Remove a aplicação e suas dependências.

## Regras de Autorização (RBAC)

- Usuários com papel `admin` possuem acesso total.
- Para usuários comuns, as permissões são verificadas no contexto da Sigla associada:
    - `application.create`: Necessário para criar aplicações em uma Sigla.
    - `application.edit`: Necessário para editar aplicações existentes.
    - `application.delete`: Necessário para excluir aplicações.
- Aplicações marcadas como `PRIVATE` só aparecem para membros da Sigla correspondente.
