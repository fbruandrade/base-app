# Prompt do projeto

## Aplicativos e suas relações

Temos em nosso IDP os seguintes aplicativos:

- Projetos
- Siglas
- Aplicativos
- APIs

Também temos a base da plataforma, construída em cima do better-auth com plugin administrativo e de organizações.

Aplicativos possuem membros, e aplicativos pertencem a uma sigla. Aplicativos podem estar associados a um ou mais projetos e aplicativos podem possuir APIs diretas e APIs que estão expostas em uma camada de middleware, isto é, API Gateway.

Siglas são estruturas organizacionais que trazem um slug ou abreviação, o nome da sigla e alguns outros campos já integrados da modelagem de dados. Siglas possuem membros e siglas possuem aplicativos.

Projetos possuem um nome, uma descrição e um slug. Projetos podem estar associados a mais de uma sigla. Projetos possuem um ou mais responsáveis da área de TI e um ou mais responsáveis da área de negócios.

APIs são contratos de exposição das aplicações, como aplicações podem ter mais de um contrato, o direto da aplicação e o exposto no API Gateway, o catálogo de API deve expor somente a ultima camada, isto é, se a aplicação está exposta no API Gateway, mostrar somente o contrato do API Gateway, e se a aplicação somente tem sua exposição no endpoint da aplicação, expor esse contrato. Trazer a informação da API por sigla e aplicação no resumo em tabela.