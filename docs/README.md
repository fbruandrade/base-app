# Documentação do projeto

Este diretório reúne a documentação funcional/técnica para facilitar revisão e refatoração.

## Índice

1. `architecture.md` — visão geral (camadas, execução, rotas)
2. `auth-and-rbac.md` — autenticação (Better Auth) e autorização (RBAC)
3. `data-model.md` — entidades principais do Prisma com diagrama Mermaid
4. `modules/` — documentação detalhada por módulo:
    - `modules/dashboard.md` — painel inicial personalizável.
    - `modules/acronyms.md` — gestão de Siglas, Times e Membros.
    - `modules/projects.md` — cadastro de Projetos e repositórios.
    - `modules/applications.md` — catálogo de Aplicações e Ambientes.
    - `modules/apis.md` — catálogo centralizado de APIs e exposições.
    - `modules/admin-permissions.md` — gestão global de papéis e permissões (RBAC).

## Como manter

- Ao criar uma nova rota em `app/`, adicione/atualize o markdown do módulo em `docs/modules/`.
- Ao alterar modelos no `prisma/schema.prisma`, atualize `docs/data-model.md`.
