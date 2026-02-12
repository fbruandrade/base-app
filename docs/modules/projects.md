# Módulo: Projetos

Este módulo gerencia o cadastro de projetos, que servem para agrupar aplicações dentro de uma Sigla.

## Funcionalidades

- **Cadastro de Projetos**: Criação e edição de projetos vinculados a Siglas.
- **Visibilidade**: Suporte a projetos `INTERNAL` e `PRIVATE`.
- **Integração Git**: Armazenamento de informações do repositório (Provedor e URL).
- **Membros do Projeto**: Gerenciamento de usuários específicos que atuam no projeto.
- **Visualização de Detalhes**: Página dedicada para ver a composição do projeto (Aplicações e Membros).

## Estrutura de Rotas

- `app/(protected)/projects/page.tsx`: Listagem principal e gerenciamento (Modais).
- `app/(protected)/projects/[id]/page.tsx`: Detalhes do projeto.

## Componentes Principais

- `ProjectManager`: Componente central que lida com a listagem, filtros (busca) e o diálogo de criação/edição.
- `ProjectDetailView`: Visualização detalhada de um projeto específico.

## Server Actions

As ações estão localizadas em `app/(protected)/projects/_actions/project-actions.ts`:
- `getProjects`: Lista todos os projetos (usado na administração).
- `createProject`: Cria um novo projeto.
- `updateProject`: Atualiza dados do projeto.
- `deleteProject`: Remove um projeto.
- `getProjectById`: Busca detalhes completos de um projeto.

## Regras de Autorização (RBAC)

- Por enquanto, a criação, edição e exclusão de projetos está restrita a usuários com papel `admin` via `checkAdmin()`.
- A visualização respeita a visibilidade: projetos `PRIVATE` só são acessíveis por membros da Sigla correspondente.
