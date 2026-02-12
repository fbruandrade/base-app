# Módulo: Catálogo de APIs

O módulo de APIs centraliza a documentação e visualização de todas as interfaces expostas pelas aplicações cadastradas no portal.

## Funcionalidades

- **Catálogo Centralizado**: Listagem de todas as APIs registradas.
- **Filtros**: Busca por nome/slug da API.
- **Visualização de Exposição**: Informação sobre como a API está exposta (ex: via API Gateway ou acesso direto) e em quais ambientes.
- **Consolidação por Aplicação**: Agrupamento visual das APIs por sua aplicação de origem.

## Estrutura de Rotas

- `app/(protected)/apis/page.tsx`: Catálogo de APIs.

## Componentes Principais

- `ApiCatalog`: Exibe a tabela de APIs com informações de protocolo, versão e exposição.

## Server Actions

As ações estão em `app/(protected)/apis/_actions/api-actions.ts`:
- `listApis`: Recupera a lista de APIs respeitando as regras de visibilidade das aplicações pai.

## Próximos Passos (Evolução)

- Integração com Swagger/OpenAPI para visualização de documentação técnica.
- Cadastro manual de novas APIs via portal.
- Registro automático de APIs via pipeline de CI/CD.
