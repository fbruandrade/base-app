# Modelo de Dados (Prisma)

Este documento descreve as principais entidades do sistema e seus relacionamentos. Para detalhes técnicos exatos, consulte o arquivo `prisma/schema.prisma`.

## Diagrama de Entidade-Relacionamento (ER)

```mermaid
erDiagram
    USER ||--o{ ACRONYM_MEMBERSHIP : possui
    USER ||--o{ PROJECT_MEMBER : possui
    USER ||--o{ ACRONYM_TEAM_MEMBER : possui
    USER ||--o{ GLOBAL_TEAM_MEMBER : possui
    
    ACRONYM ||--o{ ACRONYM_MEMBERSHIP : inclui
    ACRONYM ||--o{ PROJECT : contem
    ACRONYM ||--o{ APPLICATION : possui
    ACRONYM ||--o{ ACRONYM_TEAM : possui
    ACRONYM ||--o{ ACRONYM_INVITATION : possui
    
    PROJECT ||--o{ PROJECT_MEMBER : inclui
    PROJECT ||--o{ APPLICATION : contem
    
    APPLICATION ||--o{ APPLICATION_ENVIRONMENT : implantada_em
    APPLICATION ||--o{ API : expoe
    
    API ||--o{ API_EXPOSURE : exposta_via
    
    ROLE ||--o{ ROLE_PERMISSION : tem
    PERMISSION ||--o{ ROLE_PERMISSION : pertence_a
    
    ROLE ||--o{ ACRONYM_TEAM_MEMBER : atribuida_em
    ROLE ||--o{ GLOBAL_TEAM_MEMBER : atribuida_em
    
    EXTERNAL_GROUP ||--o{ EXTERNAL_GROUP_MAPPING : mapeia_para
    ROLE ||--o{ EXTERNAL_GROUP_MAPPING : usada_em
    ACRONYM ||--o{ EXTERNAL_GROUP_MAPPING : restringe_contexto
```

## Entidades Principais

### Usuários e Autenticação
- **User**: Armazena informações básicas do usuário e o campo `authzVersion` para controle de cache de permissões.
- **Session / Account / Verification / TwoFactor**: Entidades gerenciadas pelo `better-auth` para controle de sessão, contas externas (SSO), verificação de e-mail e 2FA.

### Governança e RBAC (Role-Based Access Control)
- **Role**: Papéis do sistema (ex: admin, developer, tech_lead).
- **Permission**: Permissões granulares (ex: `acronym.edit`, `application.create`).
- **RolePermission**: Tabela de junção entre Papéis e Permissões.
- **AuthzMeta**: Controle de versão global para invalidação de cache de autorização.
- **ExternalGroup / ExternalGroupMapping**: Mapeamento de grupos de provedores externos (ex: Entra ID) para Papéis do sistema, opcionalmente restritos a uma Sigla específica.

### Domínio de Negócio

#### Siglas (Acronym)
Representa a unidade organizacional de maior nível.
- Possui membros diretos (`AcronymMembership`).
- Pode ter múltiplos times internos (`AcronymTeam`).
- Serve como contêiner para Projetos e Aplicações.

#### Projetos (Project)
Agrupamento lógico de aplicações dentro de uma Sigla.
- Possui visibilidade (`INTERNAL` ou `PRIVATE`).
- Gerencia membros específicos do projeto.

#### Aplicações (Application)
Unidade de software implantável.
- Pode estar vinculada a um Projeto ou diretamente a uma Sigla.
- **ApplicationEnvironment**: Detalhes de implantação por ambiente (TI, HML, PROD, etc.), incluindo recursos (CPU/Memória) e URLs.

#### APIs
Interfaces de comunicação das aplicações.
- **Api**: Representa o contrato da API.
- **ApiExposure**: Define como e onde a API está exposta (ex: via API Gateway ou acesso Direto).
