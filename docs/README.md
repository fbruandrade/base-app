# Documentação do projeto

Este diretório reúne a documentação funcional/técnica para facilitar revisão e refatoração.

## Índice

1. `architecture.md` — visão geral (camadas, execução, rotas)
2. `auth-and-rbac.md` — autenticação (Better Auth) e autorização (RBAC)
3. `data-model.md` — entidades principais do Prisma (alto nível)
4. `modules/` — documentação por módulo/página

## Como manter

- Ao criar uma nova rota em `app/`, adicione/atualize o markdown do módulo em `docs/modules/`.
- Ao alterar modelos no `prisma/schema.prisma`, atualize `docs/data-model.md`.
